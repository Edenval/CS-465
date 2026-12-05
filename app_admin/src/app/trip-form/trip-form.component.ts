import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Trip } from '../models/trip';

@Component({
  selector: 'app-trip-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './trip-form.component.html'
})
export class TripFormComponent implements OnChanges {
  @Input({ required: true }) trip!: Trip;
  @Input() editing = false;
  @Input() saving = false;
  @Output() save = new EventEmitter<Trip>();
  draft = new Trip();

  ngOnChanges(): void {
    // Keep a separate copy so editing does not change the original trip.
    if (this.trip && this.trip !== this.previous) {
      this.draft = { ...this.trip, start: this.trip.start.slice(0, 10) };
      this.previous = this.trip;
    }
  }

  private previous?: Trip;

  submit(form: NgForm): void {
    if (form.invalid || this.saving) return;
    const { _id, ...fields } = this.draft;
    this.save.emit({ ...fields, code: fields.code.trim().toUpperCase() });
  }
}
