import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from './authentication.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthenticationService);
  return auth.isLoggedIn() || inject(Router).createUrlTree(['/login']);
};
