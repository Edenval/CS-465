import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthenticationService } from '../services/authentication.service';

describe('LoginComponent', () => {
  let auth: jasmine.SpyObj<AuthenticationService>;
  beforeEach(async () => {
    auth = jasmine.createSpyObj('AuthenticationService', ['login', 'isLoggedIn']);
    await TestBed.configureTestingModule({ imports: [LoginComponent], providers: [
      provideRouter([]), { provide: AuthenticationService, useValue: auth }
    ] }).compileComponents();
  });

  it('renders an email field and a masked password field', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('input[type=email]')).not.toBeNull();
    expect(page.querySelector('input[type=password]')).not.toBeNull();
  });

  it('navigates to the list after login', () => {
    auth.login.and.returnValue(of({ token: 'test' }));
    auth.isLoggedIn.and.returnValue(true);
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    const component = TestBed.createComponent(LoginComponent).componentInstance;
    component.email = 'admin@example.com';
    component.password = 'Test-password-7!';
    component.login();
    expect(auth.login).toHaveBeenCalledWith('admin@example.com', 'Test-password-7!');
    expect(router.navigate).toHaveBeenCalledWith(['/trips']);
    expect(component.password).toBe('');
  });

  it('shows an error when credentials are incorrect', () => {
    auth.login.and.returnValue(throwError(() => ({ error: { message: 'Incorrect email or password.' } })));
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.componentInstance.login();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Incorrect email or password.');
  });
});
