import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TripCardComponent } from './trip-card.component';
import { mockTrip } from '../models/mock-trip';

describe('TripCardComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TripCardComponent], providers: [provideRouter([])] }).compileComponents();
  });

  it('displays the selected trip and emits its code for deletion', () => {
    const fixture = TestBed.createComponent(TripCardComponent);
    fixture.componentRef.setInput('trip', mockTrip);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('h2')?.textContent).toContain(mockTrip.name);
    expect(page.querySelector('img')?.getAttribute('src')).toBe(mockTrip.image);
    expect(page.querySelector('a')?.getAttribute('href')).toBe('/edit-trip/TEST006');
    spyOn(fixture.componentInstance.remove, 'emit');
    page.querySelector('button')?.click();
    expect(fixture.componentInstance.remove.emit).toHaveBeenCalledWith(mockTrip.code);
  });
});
