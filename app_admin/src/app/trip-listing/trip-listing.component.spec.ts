import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { TripListingComponent } from './trip-listing.component';
import { TripDataService } from '../services/trip-data.service';
import { mockTrip } from '../models/mock-trip';

describe('TripListingComponent', () => {
  let service: jasmine.SpyObj<TripDataService>;

  beforeEach(async () => {
    service = jasmine.createSpyObj('TripDataService', ['getTrips', 'deleteTrip']);
    service.getTrips.and.returnValue(of([mockTrip]));
    await TestBed.configureTestingModule({
      imports: [TripListingComponent],
      providers: [provideRouter([]), { provide: TripDataService, useValue: service }]
    }).compileComponents();
  });

  it('renders a card for each trip from the service', () => {
    const fixture = TestBed.createComponent(TripListingComponent);
    fixture.detectChanges();
    expect(service.getTrips).toHaveBeenCalled();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelectorAll('app-trip-card').length).toBe(1);
    expect(page.textContent).toContain(mockTrip.name);
    expect(page.textContent).toContain(mockTrip.perPerson);
  });

  it('refreshes the list after deleting a trip', () => {
    const fixture = TestBed.createComponent(TripListingComponent);
    fixture.detectChanges();
    spyOn(window, 'confirm').and.returnValue(true);
    service.deleteTrip.and.returnValue(of({ message: 'Trip deleted.' }));
    service.getTrips.and.returnValue(of([]));
    fixture.componentInstance.deleteTrip(mockTrip.code);
    fixture.detectChanges();
    expect(service.deleteTrip).toHaveBeenCalledWith(mockTrip.code);
    expect(fixture.nativeElement.querySelectorAll('app-trip-card').length).toBe(0);
  });

  it('shows a message when the API is unavailable', () => {
    service.getTrips.and.returnValue(throwError(() => ({ error: { message: 'API unavailable.' } })));
    const fixture = TestBed.createComponent(TripListingComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('API unavailable.');
  });
});
