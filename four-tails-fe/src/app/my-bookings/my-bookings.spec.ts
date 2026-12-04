import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { vi } from 'vitest';

import { MyBookings } from './my-bookings';

describe('MyBookings', () => {
  let component: MyBookings;
  let fixture: ComponentFixture<MyBookings>;
  let httpTestingController: HttpTestingController;
  let router: Pick<Router, 'navigate'>;

  beforeEach(async () => {
    router = { navigate: vi.fn().mockResolvedValue(true) };
    await TestBed.configureTestingModule({
      imports: [MyBookings],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: router },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: {
                preload: {
                  bookings: [
                    {
                      bookingId: 1,
                      userName: 'Sophie L.',
                      clientName: 'Jordan P.',
                      providerId: 1,
                      providerName: 'Sophie L.',
                      serviceId: 1,
                      serviceName: 'Dog walking',
                      startDate: '2026-10-28T09:00:00',
                      endDate: '2026-10-28T10:00:00',
                      fee: 25,
                      status: 'CONFIRMED',
                      color: 'blue',
                      pets: 'Milo',
                      address: 'Park',
                      notes: '',
                    },
                    {
                      bookingId: 2,
                      userName: 'James R.',
                      clientName: 'Morgan B.',
                      providerId: 2,
                      providerName: 'James R.',
                      serviceId: 2,
                      serviceName: 'Day care',
                      startDate: '2026-11-02T11:30:00',
                      endDate: '2026-11-02T12:30:00',
                      fee: 30,
                      status: 'PENDING',
                      color: 'yellow',
                      pets: 'Luna',
                      address: 'Home',
                      notes: '',
                    },
                    {
                      bookingId: 3,
                      userName: 'Alex M.',
                      clientName: 'Casey D.',
                      providerId: 3,
                      providerName: 'Alex M.',
                      serviceId: 3,
                      serviceName: 'Home visit',
                      startDate: '2026-11-20T00:00:00Z',
                      endDate: '2026-11-20T01:00:00Z',
                      fee: 35,
                      status: 'CONFIRMED',
                      color: 'green',
                      pets: 'Oliver',
                      address: 'Home',
                      notes: '',
                    },
                    {
                      bookingId: 4,
                      userName: 'Taylor P.',
                      clientName: 'Avery K.',
                      providerId: 4,
                      providerName: 'Taylor P.',
                      serviceId: 4,
                      serviceName: 'Pet sitting',
                      startDate: '2026-11-02T16:00:00',
                      endDate: '2026-11-05T10:00:00',
                      fee: 80,
                      color: 'purple',
                      serviceColor: 'purple',
                      pets: 'Poppy',
                      status: 'CONFIRMED',
                      address: 'Home',
                      notes: '',
                    },
                  ],
                },
              },
            },
          },
        },
      ],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MyBookings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('navigates to booking details with only the booking id in navigation state', () => {
    const booking = component.bookings[0];

    component.goToBookingDetails(booking);

    expect(router.navigate).toHaveBeenCalledWith(['/bookings-details'], {
      state: { bookingId: booking.bookingId },
    });
  });

  it('should use bookings from route data and normalize their start dates', () => {
    expect(component.bookings).toHaveLength(4);
    expect(component.bookings[0].pets).toBe('Milo');
    expect(component.bookings[0].startDate).toEqual(new Date('2026-10-28T09:00:00'));
    expect(component.bookings[2].startDate).toEqual(new Date(2026, 10, 20));
  });

  it('should display the start date as an hour in the calendar', () => {
    fixture.detectChanges();

    const octoberDays = component.monthDays;
    const octoberCellIndex = octoberDays.findIndex((date) => date.getMonth() === 9 && date.getDate() === 28);
    expect(fixture.nativeElement.querySelectorAll('.month-cell')[octoberCellIndex].querySelector('strong')?.textContent.trim()).toBe('09:00');
  });

  it('should count bookings in the selected week', () => {
    fixture.detectChanges();
    component.currentDate = new Date(2026, 9, 29);

    expect(component.bookingsThisWeek).toBe(1);
  });

  it('should show all bookings as a chronological list with their details', async () => {
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.view-switcher button') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('.all-booking-card');
    expect(cards).toHaveLength(4);
    expect(cards[0].textContent).toContain('Dog walking');
    expect(cards[0].textContent).toContain('Milo');
    expect(cards[0].textContent).toContain('Jordan P.');
    expect(cards[0].textContent).toContain('$25');
    expect(cards[1].textContent).toContain('Day care');
    expect(fixture.nativeElement.querySelector('.period-controls h2')?.textContent.trim()).toBe('All bookings');
  });

  it('filters all bookings by service, status, and the role-specific person name', () => {
    fixture.detectChanges();
    const serviceFilter = fixture.nativeElement.querySelector('.booking-filters select') as HTMLSelectElement;
    const statusFilter = fixture.nativeElement.querySelectorAll('.booking-filters select')[1] as HTMLSelectElement;
    const participantFilter = fixture.nativeElement.querySelectorAll('.booking-filters select')[2] as HTMLSelectElement;

    serviceFilter.value = 'Dog walking';
    serviceFilter.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.all-booking-card')).toHaveLength(1);

    serviceFilter.value = '';
    serviceFilter.dispatchEvent(new Event('change'));
    statusFilter.value = 'PENDING';
    statusFilter.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.all-booking-card')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('.all-booking-card')?.textContent).toContain('Day care');

    statusFilter.value = '';
    statusFilter.dispatchEvent(new Event('change'));
    participantFilter.value = 'Jordan P.';
    participantFilter.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.all-booking-card')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('.all-booking-card')?.textContent).toContain('Dog walking');
  });

  it('sorts the participant options alphabetically for the current role', () => {
    fixture.detectChanges();
    const participantFilter = fixture.nativeElement.querySelectorAll('.booking-filters select')[2] as HTMLSelectElement;

    expect(Array.from(participantFilter.options).slice(1).map((option) => option.textContent)).toEqual([
      'Avery K.',
      'Casey D.',
      'Jordan P.',
      'Morgan B.',
    ]);

    vi.spyOn(component.auth, 'getRole').mockReturnValue('CLIENT');
    expect(component.bookingParticipantNames).toEqual(['Alex M.', 'James R.', 'Sophie L.', 'Taylor P.']);
  });

  it('sorts bookings by date or fee', () => {
    fixture.detectChanges();
    const sortFilter = fixture.nativeElement.querySelectorAll('.booking-filters select')[3] as HTMLSelectElement;
    const getServiceOrder = () => Array.from(
      fixture.nativeElement.querySelectorAll('.all-booking-service'),
      (service: Element) => service.textContent?.trim(),
    );

    expect(getServiceOrder()).toEqual(['Dog walking', 'Day care', 'Pet sitting', 'Home visit']);

    sortFilter.value = 'fee-asc';
    sortFilter.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(getServiceOrder()).toEqual(['Dog walking', 'Day care', 'Home visit', 'Pet sitting']);

    sortFilter.value = 'date-desc';
    sortFilter.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(getServiceOrder()).toEqual(['Home visit', 'Pet sitting', 'Day care', 'Dog walking']);

    sortFilter.value = 'fee-desc';
    sortFilter.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(getServiceOrder()).toEqual(['Pet sitting', 'Home visit', 'Day care', 'Dog walking']);
  });

  it('lets a provider reply to a pending booking by rejecting or confirming it', async () => {
    const booking = component.bookings[3];
    booking.status = 'PENDING';
    vi.spyOn(component.auth, 'getRole').mockReturnValue('PROVIDER');
    fixture.detectChanges();

    const todayIndex = component.monthDays.findIndex((date) =>
      date.getFullYear() === component.currentDate.getFullYear()
      && date.getMonth() === component.currentDate.getMonth()
      && date.getDate() === component.currentDate.getDate(),
    );
    (fixture.nativeElement.querySelectorAll('.month-cell')[todayIndex] as HTMLButtonElement).click();
    await fixture.whenStable();

    const replyButton = fixture.nativeElement.querySelector('.reply-booking-button') as HTMLButtonElement;
    expect(replyButton?.textContent.trim()).toBe('Reply');
    expect(replyButton).toBeTruthy();
    replyButton.click();
    fixture.detectChanges();

    const replyDialog = fixture.nativeElement.querySelector('#booking-reply-title')?.closest('[role="dialog"]');
    expect(replyDialog?.textContent).toContain('Choose whether to reject or confirm');
    (replyDialog?.querySelector('.modal-close') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#booking-reply-title')).toBeNull();

    replyButton.click();
    fixture.detectChanges();
    const reopenedReplyDialog = fixture.nativeElement.querySelector('#booking-reply-title')?.closest('[role="dialog"]');
    expect(reopenedReplyDialog?.querySelector('.booking-reply-reject')?.textContent.trim()).toBe('Reject');
    expect(reopenedReplyDialog?.querySelector('.booking-reply-confirm')?.textContent.trim()).toBe('Confirm');
    (reopenedReplyDialog?.querySelector('.booking-reply-reject') as HTMLButtonElement).click();
    fixture.detectChanges();
    const rejectRequest = httpTestingController.expectOne('/api/replyBookingRequest');
    expect(rejectRequest.request.method).toBe('POST');
    expect(rejectRequest.request.body).toEqual({
      bookingId: booking.bookingId,
      providerId: booking.providerId,
      currentRole: 'PROVIDER',
      status: 'REJECTED',
    });
    expect(booking.status).toBe('PENDING');
    rejectRequest.flush({ message: 'ok' });
    expect(fixture.nativeElement.querySelector('#booking-reply-title')).toBeNull();
    expect(booking.status).toBe('REJECTED');

    const confirmFixture = TestBed.createComponent(MyBookings);
    const confirmComponent = confirmFixture.componentInstance;
    const pendingBooking = confirmComponent.bookings[3];
    pendingBooking.status = 'PENDING';
    vi.spyOn(confirmComponent.auth, 'getRole').mockReturnValue('PROVIDER');
    confirmFixture.detectChanges();
    const confirmTodayIndex = confirmComponent.monthDays.findIndex((date) =>
      date.getFullYear() === confirmComponent.currentDate.getFullYear()
      && date.getMonth() === confirmComponent.currentDate.getMonth()
      && date.getDate() === confirmComponent.currentDate.getDate(),
    );
    (confirmFixture.nativeElement.querySelectorAll('.month-cell')[confirmTodayIndex] as HTMLButtonElement).click();
    await confirmFixture.whenStable();
    (confirmFixture.nativeElement.querySelector('.reply-booking-button') as HTMLButtonElement).click();
    confirmFixture.detectChanges();
    const reopenedDialog = confirmFixture.nativeElement.querySelector('#booking-reply-title')?.closest('[role="dialog"]');
    (reopenedDialog?.querySelector('.booking-reply-confirm') as HTMLButtonElement).click();
    confirmFixture.detectChanges();

    const request = httpTestingController.expectOne('/api/replyBookingRequest');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      bookingId: pendingBooking.bookingId,
      providerId: pendingBooking.providerId,
      currentRole: 'PROVIDER',
      status: 'CONFIRMED',
    });
    expect(pendingBooking.status).toBe('PENDING');

    request.flush({ message: 'ok' });

    expect(pendingBooking.status).toBe('CONFIRMED');
  });

  it('should show a multi-day booking on every covered date in Month and Week views', async () => {
    const booking = component.bookings[3];

    expect(component.bookingsForDate(new Date(2026, 10, 2))).toContain(booking);
    expect(component.bookingsForDate(new Date(2026, 10, 3))).toContain(booking);
    expect(component.bookingsForDate(new Date(2026, 10, 4))).toContain(booking);
    expect(component.bookingsForDate(new Date(2026, 10, 5))).toContain(booking);
    expect(component.bookingsForDate(new Date(2026, 10, 6))).not.toContain(booking);

    const rangeFixture = TestBed.createComponent(MyBookings);
    const rangeComponent = rangeFixture.componentInstance;
    rangeComponent.currentDate = new Date(2026, 10, 4);
    rangeFixture.detectChanges();
    const novemberDays = rangeComponent.monthDays;
    const novemberCellIndex = novemberDays.findIndex((date) => date.getMonth() === 10 && date.getDate() === 4);
    expect(rangeFixture.nativeElement.querySelectorAll('.month-cell')[novemberCellIndex].textContent).toContain('Poppy');

    rangeFixture.nativeElement.querySelector('.view-switcher button:nth-child(2)').click();
    await rangeFixture.whenStable();

    expect(rangeFixture.nativeElement.querySelectorAll('.booking-event')).toHaveLength(5);
    expect(component.bookingTimeForDate(booking, new Date(2026, 10, 3))).toBe('All day');
    expect(component.bookingTimeForDate(booking, new Date(2026, 10, 5))).toBe('10:00');
  });

  it('should identify cancelled bookings for all calendar views', () => {
    const booking = component.bookings[0];
    booking.status = 'CANCELED';
    expect(component.isBookingCancelled(booking)).toBe(true);

    booking.status = 'CANCELLED';
    expect(component.isBookingCancelled(booking)).toBe(true);
  });

  it('uses status-specific agenda marker colors and otherwise keeps the service color', () => {
    const booking = component.bookings[0];
    booking.status = 'CANCELLED';
    expect(component.agendaMarkerColor(booking)).toBe('#000000');

    booking.status = 'REJECTED';
    expect(component.agendaMarkerColor(booking)).toBe('#666666');

    booking.status = 'CONFIRMED';
    expect(component.agendaMarkerColor(booking)).toBe(booking.serviceColor);
  });

  it('maps each booking status to its badge class and readable label', () => {
    const statuses = ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'REJECTED'];

    for (const status of statuses) {
      expect(component.bookingStatusClass(status)).toBe(`booking-status-${status.toLowerCase().replaceAll('_', '-')}`);
      expect(component.bookingStatusLabel(status)).toBe(status.replaceAll('_', ' '));
    }
  });

  it('requires a cancellation reason before submitting a cancellation', () => {
    const booking = component.bookings[0];
    component.openCancellationModal(booking);

    component.confirmCancellation('   ');
    expect(component.cancellationError).toBeTruthy();
    expect(component.selectedBookingForCancellation).toBe(booking);
  });
});
