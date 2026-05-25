import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const authService = inject(AuthService);
  
  // Excluir las rutas de autenticación (login y register) que no necesitan token
  const authRoutes = ['/api/auth/login', '/api/auth/register'];
  const isAuthRoute = authRoutes.some(route => req.url.includes(route));
  
  if (isAuthRoute) {
    return next(req);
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
    return next(clonedReq);
  }

  // Si no hay token, continuar con la petición original
  return next(req);
};


