import { Component, effect, inject } from '@angular/core';
import { RouterLink, RouterOutlet, Router } from '@angular/router';

import { AuthenticationService } from './services/authentication.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.component.html'
})
export class AppComponent {
  auth = inject(AuthenticationService);
  private router = inject(Router);

  constructor() {
    effect(() => {
      if (!this.auth.isLoggedIn() && this.router.url !== '/login') {
        void this.router.navigate(['/login']);
      }
    });
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
