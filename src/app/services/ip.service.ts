import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class IpService {
  private readonly IPIFY_URL = 'https://api.ipify.org/?format=json';
  private readonly STORAGE_KEY = 'client_public_ip';
  private ipPromise: Promise<string> | null = null;

  constructor(private http: HttpClient) {}

  /**
   * Obtiene la IP pública del cliente usando api.ipify.org
   * Guarda la IP en localStorage para uso posterior
   */
  async getPublicIp(): Promise<string> {
    // Si ya hay una petición en curso, retornar esa promesa
    if (this.ipPromise) {
      return this.ipPromise;
    }

    // Verificar si ya tenemos la IP en localStorage
    const cachedIp = this.getIpFromStorage();
    if (cachedIp) {
      return Promise.resolve(cachedIp);
    }

    // Crear nueva petición a api.ipify.org
    this.ipPromise = firstValueFrom(
      this.http.get<{ ip: string }>(this.IPIFY_URL).pipe(
        timeout(5000), // Timeout de 5 segundos
        map(response => response.ip),
        catchError(error => {
          console.warn('Error al obtener IP pública:', error);
          // Si falla, retornar IP por defecto
          return of('127.0.0.1');
        })
      )
    ).then(ip => {
      const finalIp = ip || '127.0.0.1';
      // Guardar la IP en localStorage
      this.saveIpToStorage(finalIp);
      this.ipPromise = null;
      return finalIp;
    }).catch(error => {
      console.warn('Error al obtener IP pública:', error);
      const defaultIp = '127.0.0.1';
      this.saveIpToStorage(defaultIp);
      this.ipPromise = null;
      return defaultIp;
    });

    return this.ipPromise;
  }

  /**
   * Obtiene la IP desde localStorage
   */
  getIpFromStorage(): string | null {
    try {
      return localStorage.getItem(this.STORAGE_KEY);
    } catch {
      return null;
    }
  }

  /**
   * Guarda la IP en localStorage
   */
  private saveIpToStorage(ip: string): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, ip);
    } catch (error) {
      console.warn('Error al guardar IP en localStorage:', error);
    }
  }

  /**
   * Limpia la IP del localStorage
   */
  clearIpFromStorage(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.warn('Error al limpiar IP del localStorage:', error);
    }
  }

  /**
   * Inicializa la obtención de IP al iniciar la aplicación
   */
  initializeIp(): Promise<string> {
    return this.getPublicIp();
  }
}

