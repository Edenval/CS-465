import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private auth = inject(AuthenticationService);
  private router = inject(Router);
  email = '';
  password = '';
  error = '';
  busy = false;

  login(): void {
    if (this.busy) return;
    this.error = '';
    this.busy = true;
    this.auth.login(this.email.trim(), this.password).subscribe({
      next: () => {
        this.busy = false;
        this.password = '';
        if (this.auth.isLoggedIn()) void this.router.navigate(['/trips']);
        else this.error = 'The login session could not be started.';
      },
      error: err => {
        this.error = err.error?.message || 'Unable to log in. Check that the server is running.';
        this.password = '';
        this.busy = false;
      }
    });
  }
}
