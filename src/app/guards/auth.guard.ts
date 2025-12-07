import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean {
    const isAuthenticated = this.authService.isAuthenticated();
    console.log('AuthGuard - Usuario autenticado:', isAuthenticated);
    console.log('AuthGuard - Token:', this.authService.getToken());
    
    if (isAuthenticated) {
      console.log('AuthGuard - Permitiendo acceso al dashboard');
      return true;
    } else {
      console.log('AuthGuard - Redirigiendo a login');
      this.router.navigate(['/login']);
      return false;
    }
  }
}
