import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

export interface AlertModalData {
  title: string;
  message: string;
  icon?: string;
}

@Component({
  selector: 'app-alert-modal',
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule
  ],
  template: `
    <div class="alert-modal-container">
      <mat-card class="alert-card">
        <mat-card-content class="alert-content">
          <div class="alert-icon" *ngIf="data.icon">
            <mat-icon>{{ data.icon }}</mat-icon>
          </div>
          <h2 class="alert-title">{{ data.title }}</h2>
          <p class="alert-message">{{ data.message }}</p>
        </mat-card-content>
        <mat-card-actions class="alert-actions">
          <button mat-raised-button color="primary" (click)="closeModal()">
            <mat-icon>check</mat-icon>
            Aceptar
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .alert-modal-container {
      padding: 0;
    }

    .alert-card {
      min-width: 300px;
      max-width: 500px;
      margin: 0;
      border-radius: 12px;
    }

    .alert-content {
      text-align: center;
      padding: 24px;
    }

    .alert-icon {
      margin-bottom: 16px;
    }

    .alert-icon mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #ff9800;
    }

    .alert-title {
      margin: 0 0 12px 0;
      font-size: 24px;
      font-weight: 500;
      color: #333;
    }

    .alert-message {
      margin: 0;
      font-size: 16px;
      color: #666;
      line-height: 1.5;
    }

    .alert-actions {
      display: flex;
      justify-content: center;
      padding: 16px 24px 24px 24px;
    }

    .alert-actions button {
      min-width: 120px;
    }
  `]
})
export class AlertModalComponent {
  constructor(
    public dialogRef: MatDialogRef<AlertModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AlertModalData
  ) {}

  closeModal(): void {
    this.dialogRef.close();
  }
}

