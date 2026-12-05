import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TripDataService } from './trip-data.service';
import { mockTrip } from '../models/mock-trip';

describe('TripDataService', () => {
  let service: TripDataService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(TripDataService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('retrieves the trip list', () => {
    service.getTrips().subscribe(trips => expect(trips).toEqual([mockTrip]));
    const request = http.expectOne('/api/trips');
    expect(request.request.method).toBe('GET');
    request.flush([mockTrip]);
  });

  it('retrieves one trip by code', () => {
    service.getTrip(mockTrip.code).subscribe(trip => expect(trip).toEqual(mockTrip));
    const request = http.expectOne('/api/trips/TEST006');
    expect(request.request.method).toBe('GET');
    request.flush(mockTrip);
  });

  it('posts a new trip', () => {
    service.addTrip(mockTrip).subscribe(trip => expect(trip).toEqual(mockTrip));
    const request = http.expectOne('/api/trips');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(mockTrip);
    request.flush(mockTrip);
  });

  it('puts the updated trip', () => {
    const updated = { ...mockTrip, perPerson: '$480' };
    service.updateTrip(mockTrip.code, updated).subscribe(trip => expect(trip).toEqual(updated));
    const request = http.expectOne('/api/trips/TEST006');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(updated);
    request.flush(updated);
  });

  it('deletes by code', () => {
    service.deleteTrip(mockTrip.code).subscribe(result => expect(result.message).toBe('Trip deleted.'));
    const request = http.expectOne('/api/trips/TEST006');
    expect(request.request.method).toBe('DELETE');
    request.flush({ message: 'Trip deleted.' });
  });
});
