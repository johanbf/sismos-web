import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType, registerables } from 'chart.js';
import { Chart } from 'chart.js';

// Registrar todos los componentes de Chart.js
Chart.register(...registerables);
import { AuthService, User } from '../../services/auth';
import { UserActivityService, UserActivity } from '../../services/user-activity.service';
import { JsonViewerModalComponent, JsonViewerModalData } from '../json-viewer-modal/json-viewer-modal';

@Component({
  selector: 'app-user-activities',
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
    MatTableModule,
    MatPaginatorModule,
    MatCardModule,
    MatTooltipModule,
    BaseChartDirective
  ],
  templateUrl: './user-activities.html',
  styleUrl: './user-activities.scss'
})
export class UserActivitiesComponent implements OnInit {
  userName: string = 'Usuario';
  userEmail: string = '';
  activities: UserActivity[] = [];
  loading: boolean = false;
  displayedColumns: string[] = ['id', 'user', 'activity_type', 'activity_data', 'created_at'];

  // Controles de formulario
  startDateControl = new FormControl<Date | null>(null);
  endDateControl = new FormControl<Date | null>(null);
  userIdControl = new FormControl<number | null>(null);

  // Paginación
  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;

  // Gráficos
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      title: {
        display: true,
        text: 'Actividades por Tipo'
      }
    }
  };
  public barChartType: ChartType = 'bar';
  public barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  public lineChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      title: {
        display: true,
        text: 'Actividades por Día'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };
  public lineChartType: ChartType = 'line';
  public lineChartData: ChartData<'line'> = {
    labels: [],
    datasets: []
  };

  public pieChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'right',
      },
      title: {
        display: true,
        text: 'Distribución por Tipo de Actividad'
      }
    }
  };
  public pieChartType: ChartType = 'pie';
  public pieChartData: ChartData<'pie'> = {
    labels: [],
    datasets: []
  };

  public horizontalBarChartOptions: ChartConfiguration['options'] = {
    indexAxis: 'y',
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Top 10 Usuarios con Más Actividades'
      }
    },
    scales: {
      x: {
        beginAtZero: true
      }
    }
  };
  public horizontalBarChartType: ChartType = 'bar';
  public horizontalBarChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  constructor(
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar,
    private userActivityService: UserActivityService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadUserInfo();
    this.setDefaultDateRange();
    this.loadActivities();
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

  private setDefaultDateRange() {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 30);
    this.startDateControl.setValue(startDate);
    this.endDateControl.setValue(endDate);
  }

  loadActivities() {
    this.loading = true;
    const startDate = this.startDateControl.value;
    const endDate = this.endDateControl.value;
    const userId = this.userIdControl.value;

    this.userActivityService.getActivities(startDate, endDate, userId).subscribe({
      next: (response) => {
        if (response.success) {
          this.activities = response.data || [];
          this.totalItems = this.activities.length;
          this.updateCharts();
          this.snackBar.open(
            `Se cargaron ${this.activities.length} actividades`,
            'Cerrar',
            { duration: 3000 }
          );
        } else {
          this.activities = [];
          this.totalItems = 0;
          this.clearCharts();
          this.snackBar.open('Error al cargar las actividades', 'Cerrar', { duration: 3000 });
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar actividades:', error);
        this.activities = [];
        this.totalItems = 0;
        this.clearCharts();
        this.snackBar.open('Error de conexión con el servicio', 'Cerrar', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  get paginatedActivities(): UserActivity[] {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.activities.slice(start, end);
  }

  clearFilters() {
    this.setDefaultDateRange();
    this.userIdControl.setValue(null);
    this.loadActivities();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('es-PE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getUserName(activity: UserActivity): string {
    if (activity.user) {
      return `${activity.user.name} (${activity.user.email})`;
    }
    return `Usuario ID: ${activity.user_id}`;
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  openJsonViewer(activity: UserActivity) {
    let jsonData: any;
    
    // Manejar diferentes tipos de datos
    if (typeof activity.activity_data === 'string') {
      try {
        // Intentar parsear si es un string JSON
        jsonData = JSON.parse(activity.activity_data);
      } catch {
        // Si no es JSON válido, mostrar el string tal cual
        jsonData = activity.activity_data;
      }
    } else if (typeof activity.activity_data === 'object' && activity.activity_data !== null) {
      // Si ya es un objeto, usarlo directamente
      jsonData = activity.activity_data;
    } else {
      // Para cualquier otro tipo, convertirlo a string
      jsonData = { value: activity.activity_data };
    }

    const modalData: JsonViewerModalData = {
      title: `Datos de Actividad - ID: ${activity.id}`,
      jsonData: jsonData
    };

    this.dialog.open(JsonViewerModalComponent, {
      data: modalData,
      width: '90vw',
      maxWidth: '800px',
      maxHeight: '90vh',
      panelClass: 'json-modal-container'
    });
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

  private updateCharts() {
    this.updateActivitiesByTypeChart();
    this.updateActivitiesByDayChart();
    this.updateActivitiesDistributionChart();
    this.updateTopUsersChart();
  }

  private clearCharts() {
    this.barChartData = { labels: [], datasets: [] };
    this.lineChartData = { labels: [], datasets: [] };
    this.pieChartData = { labels: [], datasets: [] };
    this.horizontalBarChartData = { labels: [], datasets: [] };
  }

  private updateActivitiesByTypeChart() {
    const typeCount: { [key: string]: number } = {};
    
    this.activities.forEach(activity => {
      const type = activity.activity_type || 'Sin tipo';
      typeCount[type] = (typeCount[type] || 0) + 1;
    });

    const labels = Object.keys(typeCount);
    const data = Object.values(typeCount);
    const colors = this.generateColors(labels.length);

    this.barChartData = {
      labels: labels,
      datasets: [{
        label: 'Cantidad de Actividades',
        data: data,
        backgroundColor: colors,
        borderColor: colors.map(c => this.darkenColor(c)),
        borderWidth: 1
      }]
    };
  }

  private updateActivitiesByDayChart() {
    const dayCount: { [key: string]: number } = {};
    
    this.activities.forEach(activity => {
      const date = new Date(activity.created_at);
      const dateKey = date.toLocaleDateString('es-PE', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit' 
      });
      dayCount[dateKey] = (dayCount[dateKey] || 0) + 1;
    });

    const sortedDays = Object.keys(dayCount).sort((a, b) => {
      return new Date(a.split('/').reverse().join('-')).getTime() - 
             new Date(b.split('/').reverse().join('-')).getTime();
    });

    const labels = sortedDays;
    const data = sortedDays.map(day => dayCount[day]);

    this.lineChartData = {
      labels: labels,
      datasets: [{
        label: 'Actividades',
        data: data,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1,
        fill: true
      }]
    };
  }

  private updateActivitiesDistributionChart() {
    const typeCount: { [key: string]: number } = {};
    
    this.activities.forEach(activity => {
      const type = activity.activity_type || 'Sin tipo';
      typeCount[type] = (typeCount[type] || 0) + 1;
    });

    const labels = Object.keys(typeCount);
    const data = Object.values(typeCount);
    const colors = this.generateColors(labels.length);

    this.pieChartData = {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: colors,
        borderColor: '#fff',
        borderWidth: 2
      }]
    };
  }

  private updateTopUsersChart() {
    const userCount: { [key: string]: number } = {};
    
    this.activities.forEach(activity => {
      let userKey: string;
      if (activity.user) {
        userKey = `${activity.user.name} (${activity.user.email})`;
      } else {
        userKey = `Usuario ID: ${activity.user_id}`;
      }
      userCount[userKey] = (userCount[userKey] || 0) + 1;
    });

    // Ordenar por cantidad y tomar los top 10
    const sortedUsers = Object.entries(userCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    const labels = sortedUsers.map(([user]) => user);
    const data = sortedUsers.map(([, count]) => count);
    const colors = this.generateColors(labels.length);

    this.horizontalBarChartData = {
      labels: labels,
      datasets: [{
        label: 'Actividades',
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
    // Convertir rgba a rgb y oscurecer
    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (match) {
      const r = Math.max(0, parseInt(match[1]) - 30);
      const g = Math.max(0, parseInt(match[2]) - 30);
      const b = Math.max(0, parseInt(match[3]) - 30);
      return `rgb(${r}, ${g}, ${b})`;
    }
    return color;
  }
}

