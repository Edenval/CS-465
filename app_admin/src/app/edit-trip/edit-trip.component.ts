import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Trip } from '../models/trip';
import { TripDataService } from '../services/trip-data.service';
import { TripFormComponent } from '../trip-form/trip-form.component';

@Component({
  selector: 'app-edit-trip',
  standalone: true,
  imports: [TripFormComponent, RouterLink],
  template: `
    <h1 class="h2 mb-3">Edit Trip</h1>
    @if (error) { <div class="alert alert-danger" role="alert">{{ error }}</div> }
    @if (loading) { <p role="status">Loading trip...</p> }
    @if (trip; as selected) {
      <app-trip-form [trip]="selected" [editing]="true" [saving]="saving" (save)="updateTrip($event)"></app-trip-form>
    } @else if (!loading) {
      <a class="btn btn-outline-secondary" routerLink="/trips">Back to trips</a>
    }
  `
})
export class EditTripComponent implements OnInit {
  private tripData = inject(TripDataService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private code = '';
  trip?: Trip;
  loading = true;
  saving = false;
  error = '';

  ngOnInit(): void {
    this.code = this.route.snapshot.paramMap.get('code') || '';
    this.tripData.getTrip(this.code).subscribe({
      next: trip => { this.trip = trip; this.loading = false; },
      error: err => { this.error = err.error?.message || 'Could not load trip.'; this.loading = false; }
    });
  }

  updateTrip(trip: Trip): void {
    if (this.saving) return;
    this.saving = true;
    this.error = '';
    this.tripData.updateTrip(this.code, trip).subscribe({
      next: () => { this.saving = false; void this.router.navigate(['/trips'], { queryParams: { status: 'updated' } }); },
      error: err => { this.error = err.error?.message || 'Could not update trip.'; this.saving = false; }
    });
  }
}
