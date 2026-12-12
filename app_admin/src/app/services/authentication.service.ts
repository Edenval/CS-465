import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

interface TokenResponse { token: string; }

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  private http = inject(HttpClient);
  private storageKey = 'travlr-admin-token';
  private savedToken = signal<string | null>(null);
  private expiryTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    const token = sessionStorage.getItem(this.storageKey);
    if (token) this.saveToken(token);
  }

  private expiration(token: string): number {
    try {
      const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const exp = JSON.parse(atob(part)).exp;
      return typeof exp === 'number' && Number.isFinite(exp) ? exp * 1000 : 0;
    } catch { return 0; }
  }

  getToken(): string | null {
    const token = this.savedToken();
    return token && this.expiration(token) > Date.now() ? token : null;
  }

  isLoggedIn(): boolean { return this.getToken() !== null; }

  login(email: string, password: string): Observable<TokenResponse> {
    return this.http.post<TokenResponse>('/api/login', { email, password }).pipe(
      tap(response => this.saveToken(response.token))
    );
  }

  private saveToken(token: string): void {
    const remaining = this.expiration(token) - Date.now();
    if (remaining <= 0 || remaining > 3600000 + 1000) {
      this.logout();
      return;
    }
    clearTimeout(this.expiryTimer);
    sessionStorage.setItem(this.storageKey, token);
    this.savedToken.set(token);
    this.expiryTimer = setTimeout(() => this.logout(), remaining);
  }

  logout(): void {
    clearTimeout(this.expiryTimer);
    sessionStorage.removeItem(this.storageKey);
    this.savedToken.set(null);
  }
}
