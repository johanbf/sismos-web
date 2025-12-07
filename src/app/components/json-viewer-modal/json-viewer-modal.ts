import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

export interface JsonViewerModalData {
  title: string;
  jsonData: any;
}

@Component({
  selector: 'app-json-viewer-modal',
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule
  ],
  template: `
    <div class="json-modal-container">
      <mat-card class="json-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>code</mat-icon>
            {{ data.title }}
          </mat-card-title>
        </mat-card-header>
        <mat-card-content class="json-content">
          <pre class="json-display">{{ formattedJson }}</pre>
        </mat-card-content>
        <mat-card-actions class="json-actions">
          <button mat-raised-button color="primary" (click)="copyToClipboard()">
            <mat-icon>content_copy</mat-icon>
            Copiar
          </button>
          <button mat-raised-button (click)="closeModal()">
            <mat-icon>close</mat-icon>
            Cerrar
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .json-modal-container {
      padding: 0;
    }

    .json-card {
      min-width: 400px;
      max-width: 90vw;
      max-height: 90vh;
      margin: 0;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
    }

    mat-card-header {
      padding: 20px 24px 16px 24px;
      border-bottom: 1px solid #e0e0e0;
      
      mat-card-title {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 1.25rem;
        font-weight: 500;
        color: #333;
        margin: 0;
        
        mat-icon {
          color: #1976d2;
        }
      }
    }

    .json-content {
      flex: 1;
      overflow: auto;
      padding: 20px 24px;
      background-color: #f5f5f5;
      margin: 0;
    }

    .json-display {
      margin: 0;
      padding: 16px;
      background-color: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      font-family: 'Courier New', Courier, monospace;
      font-size: 14px;
      line-height: 1.6;
      color: #333;
      white-space: pre-wrap;
      word-wrap: break-word;
      overflow-x: auto;
      max-height: 60vh;
      overflow-y: auto;
    }

    .json-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 16px 24px 24px 24px;
      border-top: 1px solid #e0e0e0;
      
      button {
        display: flex;
        align-items: center;
        gap: 8px;
      }
    }
  `]
})
export class JsonViewerModalComponent {
  formattedJson: string = '';

  constructor(
    public dialogRef: MatDialogRef<JsonViewerModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: JsonViewerModalData
  ) {
    this.formatJson();
  }

  private formatJson(): void {
    try {
      // Si es un string, intentar parsearlo primero
      let jsonObj: any;
      if (typeof this.data.jsonData === 'string') {
        try {
          jsonObj = JSON.parse(this.data.jsonData);
        } catch {
          // Si no es JSON válido, mostrarlo como string
          this.formattedJson = this.data.jsonData;
          return;
        }
      } else {
        jsonObj = this.data.jsonData;
      }
      
      // Formatear el JSON con indentación
      this.formattedJson = JSON.stringify(jsonObj, null, 2);
    } catch (error) {
      // Si hay error, mostrar el valor original
      this.formattedJson = String(this.data.jsonData);
    }
  }

  copyToClipboard(): void {
    navigator.clipboard.writeText(this.formattedJson).then(() => {
      // Opcional: mostrar un mensaje de confirmación
      console.log('JSON copiado al portapapeles');
    }).catch(err => {
      console.error('Error al copiar al portapapeles:', err);
    });
  }

  closeModal(): void {
    this.dialogRef.close();
  }
}

