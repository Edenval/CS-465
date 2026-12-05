import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { EditTripComponent } from './edit-trip.component';
import { TripDataService } from '../services/trip-data.service';
import { mockTrip } from '../models/mock-trip';

describe('EditTripComponent', () => {
  it('loads the selected trip and saves changes by its code', async () => {
    const service = jasmine.createSpyObj('TripDataService', ['getTrip', 'updateTrip']);
    service.getTrip.and.returnValue(of(mockTrip));
    service.updateTrip.and.returnValue(of({ ...mockTrip, perPerson: '$480' }));
    await TestBed.configureTestingModule({ imports: [EditTripComponent], providers: [
      provideRouter([]),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ code: mockTrip.code }) } } },
      { provide: TripDataService, useValue: service }
    ] }).compileComponents();
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    const fixture = TestBed.createComponent(EditTripComponent);
    const component = fixture.componentInstance;
    component.ngOnInit();
    expect(service.getTrip).toHaveBeenCalledWith(mockTrip.code);
    expect(component.trip).toEqual(mockTrip);
    const updated = { ...mockTrip, perPerson: '$480' };
    component.updateTrip(updated);
    expect(service.updateTrip).toHaveBeenCalledWith(mockTrip.code, updated);
    expect(navigate).toHaveBeenCalledWith(['/trips'], { queryParams: { status: 'updated' } });
  });
});
