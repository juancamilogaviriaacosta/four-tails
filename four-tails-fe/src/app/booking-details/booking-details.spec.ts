import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { BookingDetails } from './booking-details';

describe('BookingDetails', () => {
  let component: BookingDetails;
  let fixture: ComponentFixture<BookingDetails>;
  const booking = {
    address: null,
    bookingId: 3,
    cancellationReason: null,
    clientId: 10,
    clientName: 'Juan Gaviria',
    currentRole: null,
    endDate: '2026-12-11T00:00:00Z',
    fee: 30,
    notes: null,
    pets: '3 Dogs and 1 Cat',
    providerId: 2,
    providerName: 'Ashley Dombrowsky',
    serviceId: 1,
    serviceName: 'Hosting',
    serviceColor: '#4a7144',
    startDate: '2026-12-09T00:00:00Z',
    status: 'PENDING',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingDetails],
      providers: [{
        provide: ActivatedRoute,
        useValue: { snapshot: { data: { preload: { booking } } } },
      }],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('reads the resolved booking', () => {
    expect(component.booking).toEqual(booking);
  });

  it('displays the booking details and handles optional fields', () => {
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.textContent).toContain('Hosting');
    expect(page.textContent).toContain('3 Dogs and 1 Cat');
    expect(page.textContent).toContain('Juan Gaviria');
    expect(page.textContent).toContain('Ashley Dombrowsky');
    expect(page.textContent).toContain('$30.00');
    expect(page.textContent).toContain('Address');
    expect(page.textContent).toContain('Not provided');
    expect(page.textContent).not.toContain('Cancellation reason');
  });
});
