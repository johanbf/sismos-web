import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatCardModule } from '@angular/material/card';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType, registerables } from 'chart.js';
import { Chart } from 'chart.js';
import { AuthService, User } from '../../services/auth';
import { EarthquakeService, EarthquakeFeature } from '../../services/earthquake.service';
import { DepartmentService, Department } from '../../services/department.service';
import { UserActivityService } from '../../services/user-activity.service';
import { EarthquakeModalComponent } from '../earthquake-modal/earthquake-modal';
import { AlertModalComponent, AlertModalData } from '../alert-modal/alert-modal';
import { Observable, of } from 'rxjs';
import { map, startWith, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

// Registrar todos los componentes de Chart.js
Chart.register(...registerables);

declare var google: any;

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatCardModule,
    BaseChartDirective
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit, OnDestroy {
  userName: string = 'Usuario';
  userEmail: string = '';
  map: any;
  earthquakes: EarthquakeFeature[] = [];
  loading: boolean = false;
  markers: any[] = [];

  // Controles de formulario
  startDateControl = new FormControl<Date | null>(null);
  endDateControl = new FormControl<Date | null>(null);
  departmentControl = new FormControl<string>('');
  filteredDepartments: Observable<Department[]> = of([]);
  selectedDepartment: Department | null = null;

  // Gráficos estadísticos
  public departmentChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Sismos por Departamento'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };
  public departmentChartType: ChartType = 'bar';
  public departmentChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  public colorChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'right',
      },
      title: {
        display: true,
        text: 'Distribución por Intensidad'
      }
    }
  };
  public colorChartType: ChartType = 'pie';
  public colorChartData: ChartData<'pie'> = {
    labels: [],
    datasets: []
  };

  public magnitudeChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Sismos por Rango de Magnitud'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };
  public magnitudeChartType: ChartType = 'bar';
  public magnitudeChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  constructor(
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar,
    private earthquakeService: EarthquakeService,
    private departmentService: DepartmentService,
    private userActivityService: UserActivityService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadUserInfo();
    this.setupDepartmentAutocomplete();
    this.setDefaultDateRange();
    this.loadEarthquakes();
    // Esperar a que Google Maps esté cargado
    if (typeof google !== 'undefined') {
      this.initGoogleMap();
    } else {
      // Si Google Maps no está cargado, esperar un poco
      setTimeout(() => {
        this.initGoogleMap();
      }, 1000);
    }
  }

  private setupDepartmentAutocomplete() {
    this.filteredDepartments = this.departmentControl.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(value => {
        // Asegurarse de que value sea siempre un string
        let stringValue = '';
        if (typeof value === 'string') {
          stringValue = value;
        } else if (value && typeof value === 'object' && 'name' in value) {
          stringValue = (value as Department).name || '';
        }
        const name = (stringValue || '').trim();
        // Si el campo está vacío, limpiar el departamento seleccionado y mostrar lista inicial
        if (name === '') {
          this.selectedDepartment = null;
          // Buscar con string vacío para obtener todos los departamentos
          return this.departmentService.search('').pipe(
            map(response => response.success ? (response.data || []) : [])
          );
        }
        // Si el usuario escribe cualquier texto, buscar departamentos que coincidan
        return this.departmentService.search(name).pipe(
          map(response => response.success ? (response.data || []) : [])
        );
      })
    );
  }

  private setDefaultDateRange() {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 30);
    this.startDateControl.setValue(startDate);
    this.endDateControl.setValue(endDate);
  }

  onDepartmentSelected(event: MatAutocompleteSelectedEvent) {
    const department: Department = event.option.value;
    if (department) {
      this.selectedDepartment = department;
      this.departmentControl.setValue(department.name, { emitEvent: false });
    }
  }

  displayDepartmentFn(department: Department | string): string {
    if (!department) return '';
    return typeof department === 'string' ? department : department.name;
  }

  ngOnDestroy() {
    // Limpiar marcadores del mapa
    this.clearMarkers();
  }

  private loadUserInfo() {
    const user = this.authService.getUser();
    if (user) {
      this.userName = user.name;
      this.userEmail = user.email;
    } else {
      this.userName = 'Usuario del Sistema';
      this.userEmail = 'usuario@sistema.com';
    }
  }

  private loadEarthquakes() {
    this.loading = true;
    const startDate = this.startDateControl.value;
    const endDate = this.endDateControl.value;
    // Solo enviar departamento si hay uno seleccionado Y el campo no está vacío
    const departmentValue = this.departmentControl.value?.trim();
    const department = (this.selectedDepartment && departmentValue && departmentValue !== '') 
      ? this.selectedDepartment.name 
      : undefined;

    // Registrar la actividad de búsqueda
    const activityData = this.buildSearchActivityData(startDate, endDate, department);
    // this.userActivityService.logActivity('busqueda', activityData).subscribe({
    //   next: () => {},
    //   error: (error) => console.error('Error al registrar actividad:', error)
    // });

    this.earthquakeService.getEarthquakesByFilters(startDate || undefined, endDate || undefined, department).subscribe({
      next: (response) => {
        if (response.success) {
          this.earthquakes = response.data.features || [];
          
          // Si no hay resultados, mostrar modal de alerta y limpiar markers
          if (this.earthquakes.length === 0) {
            this.clearMarkers();
            this.clearCharts();
            this.showNoResultsAlert(startDate, endDate, department);
          } else {
            this.addEarthquakeMarkers();
            this.updateCharts();
            const dateRange = startDate && endDate 
              ? `del ${startDate.toLocaleDateString()} al ${endDate.toLocaleDateString()}`
              : 'de los últimos 30 días';
            const deptText = department ? ` en ${department}` : '';
            this.snackBar.open(
              `Se cargaron ${this.earthquakes.length} sismos ${dateRange}${deptText}`,
              'Cerrar',
              { duration: 3000 }
            );
          }
        } else {
          this.clearMarkers();
          this.clearCharts();
          this.snackBar.open('Error al cargar los sismos', 'Cerrar', { duration: 3000 });
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar sismos:', error);
        this.clearMarkers();
        this.snackBar.open('Error de conexión con el servicio de sismos', 'Cerrar', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  private initGoogleMap() {
    // Verificar que Google Maps esté disponible
    if (typeof google === 'undefined' || !google.maps) {
      console.error('Google Maps no está cargado');
      return;
    }

    // Inicializar el mapa de Google
    const mapElement = document.getElementById('google-map');
    if (mapElement) {
      this.map = new google.maps.Map(mapElement, {
        center: { lat: -12.0464, lng: -77.0428 }, // Lima, Perú
        zoom: 6,
        mapTypeId: google.maps.MapTypeId.ROADMAP,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });

      // Si ya tenemos sismos cargados, agregar los marcadores
      if (this.earthquakes.length > 0) {
        this.addEarthquakeMarkers();
      }
    }
  }

  private addEarthquakeMarkers() {
    if (!this.map || this.earthquakes.length === 0) {
      return;
    }

    // Limpiar marcadores existentes
    this.clearMarkers();

    this.earthquakes.forEach((earthquake) => {
      const coordinates = earthquake.geometry.coordinates;
      const [lng, lat] = coordinates;
      
      // Determinar el color del marcador basado en la magnitud
      const magnitude = earthquake.properties.magnitud;
      let markerColor = 'red';
      
      if (magnitude < 4.5) {
        markerColor = 'green';
      } else if (magnitude < 6.0) {
        markerColor = 'yellow';
      } else {
        markerColor = 'red';
      }

      const marker = new google.maps.Marker({
        position: { lat, lng },
        map: this.map,
        title: `Sismo - Magnitud: ${magnitude}`,
        icon: {
          url: `https://maps.google.com/mapfiles/ms/icons/${markerColor}-dot.png`,
          scaledSize: new google.maps.Size(32, 32)
        }
      });

      // Agregar evento de clic al marcador para abrir el modal
      marker.addListener('click', () => {
        this.openEarthquakeModal(earthquake);
      });

      this.markers.push(marker);
    });

    // Ajustar la vista del mapa para mostrar todos los marcadores
    if (this.markers.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      this.markers.forEach(marker => {
        bounds.extend(marker.getPosition()!);
      });
      this.map.fitBounds(bounds);
    }
  }

  openEarthquakeModal(earthquake: EarthquakeFeature): void {
    // Registrar la actividad de consulta de detalle
    const activityData = this.buildDetailActivityData(earthquake);
    this.userActivityService.logActivity('consulta', activityData).subscribe({
      next: () => {},
      error: (error) => console.error('Error al registrar actividad:', error)
    });

    this.dialog.open(EarthquakeModalComponent, {
      data: { earthquake },
      width: '90vw',
      maxWidth: '600px',
      maxHeight: '90vh',
      panelClass: 'earthquake-modal-container'
    });
  }

  private showNoResultsAlert(startDate: Date | null, endDate: Date | null, department: string | undefined): void {
    const dateRange = startDate && endDate 
      ? `del ${startDate.toLocaleDateString()} al ${endDate.toLocaleDateString()}`
      : 'en el rango de fechas seleccionado';
    const deptText = department ? ` en el departamento de ${department}` : '';
    
    const alertData: AlertModalData = {
      title: 'No se encontraron resultados',
      message: `No se encontraron sismos ${dateRange}${deptText}. Por favor, intente con otros filtros de búsqueda.`,
      icon: 'search_off'
    };

    this.dialog.open(AlertModalComponent, {
      data: alertData,
      width: '90vw',
      maxWidth: '500px',
      panelClass: 'alert-modal-container'
    });
  }

  private clearMarkers() {
    this.markers.forEach(marker => {
      marker.setMap(null);
    });
    this.markers = [];
  }

  refreshEarthquakes() {
    // Registrar la actividad de actualización
    const startDate = this.startDateControl.value;
    const endDate = this.endDateControl.value;
    const departmentValue = this.departmentControl.value?.trim();
    const department = (this.selectedDepartment && departmentValue && departmentValue !== '') 
      ? this.selectedDepartment.name 
      : undefined;
    const activityData = this.buildSearchActivityData(startDate, endDate, department, 'actualizacion');
    // this.userActivityService.logActivity('busqueda', activityData).subscribe({
    //   next: () => {},
    //   error: (error) => console.error('Error al registrar actividad:', error)
    // });
    
    this.loadEarthquakes();
  }

  clearDepartment() {
    this.departmentControl.setValue('');
    this.selectedDepartment = null;
  }

  clearFilters() {
    // Registrar la actividad de limpieza de filtros
    // this.userActivityService.logActivity('busqueda', 'Limpieza de filtros - búsqueda con valores por defecto').subscribe({
    //   next: () => {},
    //   error: (error) => console.error('Error al registrar actividad:', error)
    // });
    
    this.setDefaultDateRange();
    this.departmentControl.setValue('');
    this.selectedDepartment = null;
    this.loadEarthquakes();
  }

  private buildSearchActivityData(startDate: Date | null, endDate: Date | null, department: string | undefined, action: string = 'busqueda'): string {
    const parts: string[] = [];
    
    if (action !== 'busqueda') {
      parts.push(`Acción: ${action}`);
    }
    
    if (startDate && endDate) {
      parts.push(`Rango de fechas: ${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`);
    } else if (startDate) {
      parts.push(`Fecha inicio: ${startDate.toLocaleDateString()}`);
    } else if (endDate) {
      parts.push(`Fecha fin: ${endDate.toLocaleDateString()}`);
    } else {
      parts.push('Rango de fechas: últimos 30 días (por defecto)');
    }
    
    if (department) {
      parts.push(`Departamento: ${department}`);
    } else {
      parts.push('Departamento: todos');
    }
    
    return parts.join(' | ');
  }

  private buildDetailActivityData(earthquake: EarthquakeFeature): string {
    const props = earthquake.properties;
    return `Consulta de detalle de sismo - ID: ${earthquake.id}, Magnitud: ${props.magnitud}, Fecha: ${props.fecha || 'N/A'}, Departamento: ${props.departamento || 'N/A'}, Ubicación: ${props.ubicacion_completa || 'N/A'}`;
  }

  goToUserActivities() {
    this.router.navigate(['/user-activities']);
  }

  getTotalDepartments(): number {
    const departments = new Set<string>();
    this.earthquakes.forEach(earthquake => {
      const dept = earthquake.properties.departamento;
      if (dept) {
        departments.add(dept);
      }
    });
    return departments.size;
  }

  private updateCharts() {
    this.updateDepartmentChart();
    this.updateColorChart();
    this.updateMagnitudeChart();
  }

  private clearCharts() {
    this.departmentChartData = { labels: [], datasets: [] };
    this.colorChartData = { labels: [], datasets: [] };
    this.magnitudeChartData = { labels: [], datasets: [] };
  }

  private updateDepartmentChart() {
    const departmentCount: { [key: string]: number } = {};
    
    this.earthquakes.forEach(earthquake => {
      const dept = earthquake.properties.departamento || 'Sin departamento';
      departmentCount[dept] = (departmentCount[dept] || 0) + 1;
    });

    // Ordenar por cantidad y tomar los top 10
    const sortedDepts = Object.entries(departmentCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    const labels = sortedDepts.map(([dept]) => dept);
    const data = sortedDepts.map(([, count]) => count);
    const colors = this.generateColors(labels.length);

    this.departmentChartData = {
      labels: labels,
      datasets: [{
        label: 'Cantidad de Sismos',
        data: data,
        backgroundColor: colors,
        borderColor: colors.map(c => this.darkenColor(c)),
        borderWidth: 1
      }]
    };
  }

  private updateColorChart() {
    let greenCount = 0;
    let yellowCount = 0;
    let redCount = 0;

    this.earthquakes.forEach(earthquake => {
      const magnitude = earthquake.properties.magnitud;
      if (magnitude < 4.5) {
        greenCount++;
      } else if (magnitude < 6.0) {
        yellowCount++;
      } else {
        redCount++;
      }
    });

    this.colorChartData = {
      labels: ['Baja (Verde)', 'Media (Amarillo)', 'Alta (Rojo)'],
      datasets: [{
        data: [greenCount, yellowCount, redCount],
        backgroundColor: [
          'rgba(76, 175, 80, 0.8)',   // Verde
          'rgba(255, 235, 59, 0.8)',  // Amarillo
          'rgba(244, 67, 54, 0.8)'    // Rojo
        ],
        borderColor: [
          'rgb(76, 175, 80)',
          'rgb(255, 235, 59)',
          'rgb(244, 67, 54)'
        ],
        borderWidth: 2
      }]
    };
  }

  private updateMagnitudeChart() {
    const ranges = {
      '0-3.0': 0,
      '3.0-4.0': 0,
      '4.0-4.5': 0,
      '4.5-5.0': 0,
      '5.0-6.0': 0,
      '6.0-7.0': 0,
      '7.0+': 0
    };

    this.earthquakes.forEach(earthquake => {
      const magnitude = earthquake.properties.magnitud;
      if (magnitude < 3.0) {
        ranges['0-3.0']++;
      } else if (magnitude < 4.0) {
        ranges['3.0-4.0']++;
      } else if (magnitude < 4.5) {
        ranges['4.0-4.5']++;
      } else if (magnitude < 5.0) {
        ranges['4.5-5.0']++;
      } else if (magnitude < 6.0) {
        ranges['5.0-6.0']++;
      } else if (magnitude < 7.0) {
        ranges['6.0-7.0']++;
      } else {
        ranges['7.0+']++;
      }
    });

    const labels = Object.keys(ranges);
    const data = Object.values(ranges);
    const colors = this.generateColors(labels.length);

    this.magnitudeChartData = {
      labels: labels,
      datasets: [{
        label: 'Cantidad de Sismos',
        data: data,
        backgroundColor: colors,
        borderColor: colors.map(c => this.darkenColor(c)),
        borderWidth: 1
      }]
    };
  }

  private generateColors(count: number): string[] {
    const colors = [
      'rgba(54, 162, 235, 0.8)',  // Azul
      'rgba(255, 99, 132, 0.8)',  // Rojo
      'rgba(75, 192, 192, 0.8)',  // Verde azulado
      'rgba(255, 206, 86, 0.8)',  // Amarillo
      'rgba(153, 102, 255, 0.8)', // Morado
      'rgba(255, 159, 64, 0.8)',  // Naranja
      'rgba(199, 199, 199, 0.8)', // Gris
      'rgba(83, 102, 255, 0.8)',  // Azul índigo
      'rgba(255, 99, 255, 0.8)',  // Rosa
      'rgba(99, 255, 132, 0.8)'   // Verde claro
    ];
    
    const result: string[] = [];
    for (let i = 0; i < count; i++) {
      result.push(colors[i % colors.length]);
    }
    return result;
  }

  private darkenColor(color: string): string {
    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (match) {
      const r = Math.max(0, parseInt(match[1]) - 30);
      const g = Math.max(0, parseInt(match[2]) - 30);
      const b = Math.max(0, parseInt(match[3]) - 30);
      return `rgb(${r}, ${g}, ${b})`;
    }
    return color;
  }

  logout() {
    this.authService.logout();
    this.snackBar.open('Sesión cerrada exitosamente', 'Cerrar', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top'
    });
    this.router.navigate(['/login']);
  }
}
