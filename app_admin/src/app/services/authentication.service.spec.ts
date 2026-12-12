import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthenticationService } from './authentication.service';
import { authInterceptor } from './auth.interceptor';
import { authGuard } from './auth.guard';
import { TripDataService } from './trip-data.service';
import { mockTrip } from '../models/mock-trip';

const storageKey = 'travlr-admin-token';
function mockToken(exp: number): string {
  return `header.${btoa(JSON.stringify({ exp })).replace(/=+$/, '')}.signature`;
}

describe('Admin authentication', () => {
  let auth: AuthenticationService;
  let http: HttpTestingController;
  let data: TripDataService;
  let router: Router;

  beforeEach(() => {
    sessionStorage.removeItem(storageKey);
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), provideRouter([])
    ] });
    auth = TestBed.inject(AuthenticationService);
    data = TestBed.inject(TripDataService);
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });
  afterEach(() => { auth.logout(); http.verify(); });

  function signIn(): string {
    const token = mockToken(Math.floor(Date.now() / 1000) + 3600);
    auth.login('admin@example.com', 'Test-password-7!').subscribe();
    const request = http.expectOne('/api/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: 'admin@example.com', password: 'Test-password-7!' });
    expect(request.request.headers.has('Authorization')).toBeFalse();
    request.flush({ token });
    return token;
  }

  it('saves the token after login and removes it on logout', () => {
    expect(auth.isLoggedIn()).toBeFalse();
    const token = signIn();
    expect(auth.isLoggedIn()).toBeTrue();
    expect(sessionStorage.getItem(storageKey)).toBe(token);
    auth.logout();
    expect(auth.isLoggedIn()).toBeFalse();
    expect(sessionStorage.getItem(storageKey)).toBeNull();
  });

  it('does not create a session when login fails', () => {
    auth.login('admin@example.com', 'Wrong-password-7!').subscribe({ error: () => {} });
    http.expectOne('/api/login').flush({ message: 'Incorrect email or password.' }, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isLoggedIn()).toBeFalse();
  });

  it('rejects an expired login token', () => {
    auth.login('admin@example.com', 'Test-password-7!').subscribe();
    http.expectOne('/api/login').flush({ token: mockToken(Math.floor(Date.now() / 1000) - 1) });
    expect(auth.isLoggedIn()).toBeFalse();
  });

  it('redirects guests away from protected routes', () => {
    const state = {} as Parameters<typeof authGuard>[1];
    const route = {} as Parameters<typeof authGuard>[0];
    const result = TestBed.runInInjectionContext(() => authGuard(route, state));
    expect(result).toEqual(router.createUrlTree(['/login']));
    signIn();
    expect(TestBed.runInInjectionContext(() => authGuard(route, state))).toBeTrue();
  });

  it('attaches the bearer token to each write request but not public reads', () => {
    const token = signIn();
    data.getTrips().subscribe();
    const read = http.expectOne('/api/trips');
    expect(read.request.headers.has('Authorization')).toBeFalse();
    read.flush([mockTrip]);
    data.addTrip(mockTrip).subscribe();
    const add = http.expectOne('/api/trips');
    expect(add.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    add.flush(mockTrip);
    data.updateTrip(mockTrip.code, mockTrip).subscribe();
    const edit = http.expectOne('/api/trips/' + mockTrip.code);
    expect(edit.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    edit.flush(mockTrip);
    data.deleteTrip(mockTrip.code).subscribe();
    const remove = http.expectOne('/api/trips/' + mockTrip.code);
    expect(remove.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    remove.flush({ message: 'Trip deleted.' });
  });

  it('clears the session when the server rejects a token', () => {
    signIn();
    spyOn(router, 'navigate').and.resolveTo(true);
    data.addTrip(mockTrip).subscribe({ error: () => {} });
    http.expectOne('/api/trips').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isLoggedIn()).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
