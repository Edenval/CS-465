import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Trip } from '../models/trip';

@Injectable({ providedIn: 'root' })
export class TripDataService {
  private http = inject(HttpClient);
  private url = '/api/trips';

  getTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(this.url);
  }

  getTrip(code: string): Observable<Trip> {
    return this.http.get<Trip>(`${this.url}/${encodeURIComponent(code)}`);
  }

  addTrip(trip: Trip): Observable<Trip> {
    return this.http.post<Trip>(this.url, trip);
  }

  updateTrip(code: string, trip: Trip): Observable<Trip> {
    return this.http.put<Trip>(`${this.url}/${encodeURIComponent(code)}`, trip);
  }

  deleteTrip(code: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.url}/${encodeURIComponent(code)}`);
  }
}
