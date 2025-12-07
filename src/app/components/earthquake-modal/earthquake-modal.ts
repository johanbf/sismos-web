import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { EarthquakeFeature } from '../../services/earthquake.service';

@Component({
  selector: 'app-earthquake-modal',
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatCardModule,
    MatChipsModule
  ],
  templateUrl: './earthquake-modal.html',
  styleUrl: './earthquake-modal.scss'
})
export class EarthquakeModalComponent {
  constructor(
    public dialogRef: MatDialogRef<EarthquakeModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { earthquake: EarthquakeFeature }
  ) {}

  get magnitudeColor(): string {
    const magnitude = this.data.earthquake.properties.magnitud;
    if (magnitude < 4.5) return 'green';
    if (magnitude < 6.0) return 'orange';
    return 'red';
  }

  get magnitudeClass(): string {
    const magnitude = this.data.earthquake.properties.magnitud;
    if (magnitude < 4.5) return 'magnitude-low';
    if (magnitude < 6.0) return 'magnitude-medium';
    return 'magnitude-high';
  }

  get intensityLevel(): string {
    const magnitude = this.data.earthquake.properties.magnitud;
    if (magnitude < 4.5) return 'Baja';
    if (magnitude < 6.0) return 'Moderada';
    return 'Alta';
  }

  formatDate(dateString: string | null): string {
    if (!dateString) return 'No disponible';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-PE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    } catch {
      return 'No disponible';
    }
  }

  formatTime(timeString: string | null): string {
    if (!timeString) return 'No disponible';
    try {
      const time = new Date(`2000-01-01T${timeString}`);
      return time.toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return timeString;
    }
  }

  getGoogleMapsUrl(): string {
    const coords = this.data.earthquake.properties.coordenadas;
    return `https://www.google.com/maps?q=${coords.latitud},${coords.longitud}`;
  }

  closeModal(): void {
    this.dialogRef.close();
  }
}
