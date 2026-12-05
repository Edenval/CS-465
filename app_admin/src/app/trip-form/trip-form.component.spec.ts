import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TripFormComponent } from './trip-form.component';
import { Trip } from '../models/trip';
import { mockTrip } from '../models/mock-trip';

describe('TripFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TripFormComponent], providers: [provideRouter([])] }).compileComponents();
  });

  it('disables save for an empty new trip', async () => {
    const fixture = TestBed.createComponent(TripFormComponent);
    fixture.componentRef.setInput('trip', new Trip());
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBeTrue();
  });

  it('loads an existing trip and emits updated values without modifying the original', async () => {
    const fixture = TestBed.createComponent(TripFormComponent);
    fixture.componentRef.setInput('trip', mockTrip);
    fixture.componentRef.setInput('editing', true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const name = page.querySelector<HTMLInputElement>('#name')!;
    expect(name.value).toBe(mockTrip.name);
    expect(page.querySelector<HTMLInputElement>('#start')!.value).toBe('2027-06-12');
    expect(page.querySelector<HTMLInputElement>('#code')!.readOnly).toBeTrue();
    name.value = 'Harbor Reef Updated';
    name.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    spyOn(fixture.componentInstance.save, 'emit');
    page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    expect(fixture.componentInstance.save.emit).toHaveBeenCalledWith(jasmine.objectContaining({ name: 'Harbor Reef Updated' }));
    expect(mockTrip.name).toBe('Harbor Reef');
  });
});
