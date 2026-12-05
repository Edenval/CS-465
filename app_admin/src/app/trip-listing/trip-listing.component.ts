import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Trip } from '../models/trip';
import { TripDataService } from '../services/trip-data.service';
import { TripCardComponent } from '../trip-card/trip-card.component';

@Component({
  selector: 'app-trip-listing',
  standalone: true,
  imports: [RouterLink, TripCardComponent],
  templateUrl: './trip-listing.component.html'
})
export class TripListingComponent implements OnInit {
  private tripData = inject(TripDataService);
  private route = inject(ActivatedRoute);
  message = '';
  trips: Trip[] = [];
  loading = true;
  deleting = false;
  error = '';

  ngOnInit(): void {
    const status = this.route.snapshot.queryParamMap.get('status');
    if (status === 'added') this.message = 'Trip added successfully.';
    if (status === 'updated') this.message = 'Trip updated successfully.';
    this.loadTrips();
  }

  loadTrips(): void {
    this.loading = true;
    this.error = '';
    this.tripData.getTrips().subscribe({
      next: trips => { this.trips = trips; this.loading = false; },
      error: err => { this.error = err.error?.message || 'Could not load trips.'; this.loading = false; }
    });
  }

  deleteTrip(code: string): void {
    if (this.deleting || !window.confirm(`Delete trip ${code}?`)) return;
    this.deleting = true;
    this.error = '';
    this.tripData.deleteTrip(code).subscribe({
      next: () => { this.deleting = false; this.message = 'Trip deleted successfully.'; this.loadTrips(); },
      error: err => { this.error = err.error?.message || 'Could not delete trip.'; this.deleting = false; }
    });
  }
}
