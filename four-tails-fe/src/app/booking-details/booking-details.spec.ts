import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../utils/auth-service';
import { ApiUrlService } from '../utils/api-url.service';

import { BookingDetails } from './booking-details';

describe('BookingDetails', () => {
  let component: BookingDetails;
  let fixture: ComponentFixture<BookingDetails>;
  let httpTestingController: HttpTestingController;
  let booking: typeof bookingTemplate;
  const auth = { getRole: vi.fn(() => 'CLIENT') };
  const bookingTemplate = {
    address: null,
    bookingId: 3,
    cancellationReason: null as string | null,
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
    status: 'PENDING' as string,
  };
  const route = { snapshot: { data: { preload: { booking: { ...bookingTemplate } } } } };

  function createComponent(role = 'CLIENT', status = 'PENDING'): void {
    auth.getRole.mockReturnValue(role);
    booking = { ...bookingTemplate, status };
    route.snapshot.data.preload.booking = booking;
    fixture = TestBed.createComponent(BookingDetails);
    component = fixture.componentInstance;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingDetails],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
        { provide: ApiUrlService, useValue: { apiUrl: '' } },
        { provide: ActivatedRoute, useValue: route },
      ],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('creates and reads the resolved booking', () => {
    createComponent();

    expect(component).toBeTruthy();
    expect(component.booking).toMatchObject({
      ...booking,
      startDate: new Date(2026, 11, 9),
      endDate: new Date(2026, 11, 11),
    });
  });

  it('displays the booking details and handles optional fields', () => {
    createComponent();
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.textContent).toContain('Hosting');
    expect(page.textContent).toContain('Wed, Dec 9, 2026');
    expect(page.textContent).toContain('Fri, Dec 11, 2026');
    expect(page.textContent).toContain('3 Dogs and 1 Cat');
    expect(page.textContent).toContain('Juan Gaviria');
    expect(page.textContent).toContain('Ashley Dombrowsky');
    expect(page.textContent).toContain('$30.00');
    expect(page.textContent).toContain('Address');
    expect(page.textContent).toContain('Not provided');
    expect(page.textContent).not.toContain('Cancellation reason');
  });

  it('lets a client cancel but not accept or reject a booking', () => {
    createComponent('CLIENT');
    fixture.detectChanges();

    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button'), (button: HTMLButtonElement) =>
      button.textContent?.trim());
    expect(buttons).toEqual(['Cancel booking']);

    (fixture.nativeElement.querySelector('.cancel-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    const reason = fixture.nativeElement.querySelector('#booking-cancellation-reason') as HTMLTextAreaElement;
    reason.value = 'Plans changed';

    (fixture.nativeElement.querySelector('.cancel-button') as HTMLButtonElement).click();

    const request = httpTestingController.expectOne('/api/cancelBooking');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toMatchObject({
      bookingId: booking.bookingId,
      clientId: booking.clientId,
      providerId: booking.providerId,
      cancellationReason: 'Plans changed',
      currentRole: 'CLIENT',
    });

    request.flush([]);

    expect(component.booking?.status).toBe('CANCELLED');
    expect(component.booking?.cancellationReason).toBe('Plans changed');
  });

  it('lets a provider accept or reject a pending booking', () => {
    createComponent('PROVIDER');
    fixture.detectChanges();

    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button'), (button: HTMLButtonElement) =>
      button.textContent?.trim());
    expect(buttons).toEqual(['Reject', 'Accept booking']);

    (fixture.nativeElement.querySelector('.confirm-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Are you sure you want to accept this booking?');
    expect(httpTestingController.match('/api/replyBookingRequest')).toHaveLength(0);

    (fixture.nativeElement.querySelector('.reply-confirmation-yes') as HTMLButtonElement)?.click();
    const request = httpTestingController.expectOne('/api/replyBookingRequest');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      bookingId: booking.bookingId,
      providerId: booking.providerId,
      currentRole: 'PROVIDER',
      status: 'CONFIRMED',
    });
    request.flush({ message: 'ok' });

    expect(component.booking?.status).toBe('CONFIRMED');
    expect(component.canCancelBooking).toBe(true);
  });

  it('does not reply when the provider dismisses the confirmation modal', () => {
    createComponent('PROVIDER');
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.reject-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Are you sure you want to reject this booking?');

    (fixture.nativeElement.querySelector('.dismiss-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    expect(httpTestingController.match('/api/replyBookingRequest')).toHaveLength(0);
    expect(component.booking?.status).toBe('PENDING');
  });

  it('lets a provider cancel a confirmed booking without reply actions', () => {
    createComponent('PROVIDER', 'CONFIRMED');
    fixture.detectChanges();

    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button'), (button: HTMLButtonElement) =>
      button.textContent?.trim());
    expect(buttons).toEqual(['Cancel booking']);
  });

});
