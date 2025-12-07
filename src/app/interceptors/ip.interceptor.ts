import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';

export const ipInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  // Excluir la petición a api.ipify.org para evitar bucles
  if (req.url.includes('api.ipify.org')) {
    return next(req);
  }

  // Obtener la IP directamente desde localStorage de forma síncrona (no bloquea)
  // Si no está disponible, usar IP por defecto
  // La IP se obtendrá en segundo plano al iniciar la app
  let clientIp = '127.0.0.1';
  try {
    const storedIp = localStorage.getItem('client_public_ip');
    if (storedIp) {
      clientIp = storedIp;
    }
  } catch (error) {
    // Si hay error al acceder a localStorage, usar IP por defecto
    console.warn('Error al leer IP del localStorage:', error);
  }

  // Agregar la IP pública como header en la petición
  // No esperamos a que se obtenga la IP, usamos la disponible inmediatamente
  const clonedReq = req.clone({
    setHeaders: {
      'X-Client-IP': clientIp
    }
  });

  return next(clonedReq);
};

