import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AddTripComponent } from './add-trip.component';
import { TripDataService } from '../services/trip-data.service';
import { mockTrip } from '../models/mock-trip';

describe('AddTripComponent', () => {
  it('saves a new trip and returns to the listing', async () => {
    const service = jasmine.createSpyObj('TripDataService', ['addTrip']);
    service.addTrip.and.returnValue(of(mockTrip));
    await TestBed.configureTestingModule({ imports: [AddTripComponent], providers: [
      provideRouter([]), { provide: TripDataService, useValue: service }
    ] }).compileComponents();
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    const fixture = TestBed.createComponent(AddTripComponent);
    fixture.componentInstance.addTrip(mockTrip);
    expect(service.addTrip).toHaveBeenCalledWith(mockTrip);
    expect(navigate).toHaveBeenCalledWith(['/trips'], { queryParams: { status: 'added' } });
  });
});
