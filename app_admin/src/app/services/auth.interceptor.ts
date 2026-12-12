import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthenticationService } from './authentication.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!/^\/api\/trips(?:\/|$)/.test(request.url) || !['POST', 'PUT', 'DELETE'].includes(request.method)) {
    return next(request);
  }
  const auth = inject(AuthenticationService);
  const router = inject(Router);
  const token = auth.getToken();
  const secured = token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request;
  return next(secured).pipe(catchError((error: HttpErrorResponse) => {
    if (error.status === 401) {
      auth.logout();
      void router.navigate(['/login']);
    }
    return throwError(() => error);
  }));
};
