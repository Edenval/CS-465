import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Trip } from '../models/trip';
import { TripDataService } from '../services/trip-data.service';
import { TripFormComponent } from '../trip-form/trip-form.component';

@Component({
  selector: 'app-add-trip',
  standalone: true,
  imports: [TripFormComponent],
  template: `
    <h1 class="h2 mb-3">Add Trip</h1>
    @if (error) { <div class="alert alert-danger" role="alert">{{ error }}</div> }
    <app-trip-form [trip]="trip" [saving]="saving" (save)="addTrip($event)"></app-trip-form>
  `
})
export class AddTripComponent {
  private tripData = inject(TripDataService);
  private router = inject(Router);
  trip = new Trip();
  saving = false;
  error = '';

  addTrip(trip: Trip): void {
    if (this.saving) return;
    this.saving = true;
    this.error = '';
    this.tripData.addTrip(trip).subscribe({
      next: () => { this.saving = false; void this.router.navigate(['/trips'], { queryParams: { status: 'added' } }); },
      error: err => { this.error = err.error?.message || 'Could not add trip.'; this.saving = false; }
    });
  }
}
