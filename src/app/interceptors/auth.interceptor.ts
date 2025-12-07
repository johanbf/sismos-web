import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  // Excluir las rutas de autenticación (login y register) que no necesitan token
  const authRoutes = ['/api/auth/login', '/api/auth/register'];
  const isAuthRoute = authRoutes.some(route => req.url.includes(route));
  
  if (isAuthRoute) {
    return next(req);
  }

  // Verificar si el token está vencido antes de hacer la petición
  if (authService.isTokenExpired()) {
    authService.logout();
    router.navigate(['/login']);
    return throwError(() => new Error('Token vencido'));
  }

  // Obtener el token del servicio de autenticación
  const token = authService.getToken();
  
  // Si hay token, agregarlo al header Authorization
  if (token) {
    const clonedReq = req.clone({
      setHeaders: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    return next(clonedReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // Si recibimos un error 401 (Unauthorized), el token es inválido o vencido
        if (error.status === 401) {
          authService.logout();
          router.navigate(['/login']);
        }
        return throwError(() => error);
      })
    );
  }

  // Si no hay token, continuar con la petición original
  return next(req);
};


