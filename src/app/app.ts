import { Component, signal, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { IpService } from './services/ip.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('sistema-sismos');
  private ipService = inject(IpService);

  ngOnInit(): void {
    // Inicializar la obtención de IP al iniciar la aplicación
    // No bloquea la aplicación, se ejecuta en segundo plano
    // Si ya hay una IP en localStorage, no hace nada
    if (!this.ipService.getIpFromStorage()) {
      // Solo obtener IP si no está en localStorage
      this.ipService.initializeIp().catch(error => {
        console.warn('Error al inicializar IP:', error);
      });
    }
  }
}
