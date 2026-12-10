import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../utils/auth-service';
import { ApiUrlService } from '../utils/api-url.service';

interface BookingDetailsData {
  bookingId: number;
  clientId: number;
  clientName: string | null;
  providerId: number;
  providerName: string | null;
  serviceId: number;
  serviceName: string | null;
  serviceColor: string | null;
  startDate: Date | string;
  endDate: Date | string;
  fee: number;
  pets: string | null;
  address: string | null;
  notes: string | null;
  status: string | null;
  cancellationReason: string | null;
}

@Component({
  selector: 'app-booking-details',
  imports: [CommonModule, RouterLink],
  templateUrl: './booking-details.html',
  styleUrl: './booking-details.css',
})
export class BookingDetails {
  readonly booking: BookingDetailsData | null;
  actionError = '';
  actionMessage = '';
  isSubmittingAction = false;
  isCancellationFormOpen = false;
  replyConfirmationStatus: 'CONFIRMED' | 'REJECTED' | null = null;

  constructor(
    route: ActivatedRoute,
    public cdr: ChangeDetectorRef,
    private readonly http: HttpClient,
    private readonly auth: AuthService,
    private readonly apiUrl: ApiUrlService,
  ) {
    const booking: BookingDetailsData | undefined = route.snapshot.data['preload']?.booking;
    this.booking = booking
      ? {
          ...booking,
          startDate: this.parseBookingDate(booking.startDate),
          endDate: this.parseBookingDate(booking.endDate),
        }
      : null;
  }

  get canReplyToBooking(): boolean {
    return this.auth.getRole() === 'PROVIDER' && this.booking?.status === 'PENDING';
  }

  get canCancelBooking(): boolean {
    if (this.booking?.status !== 'PENDING' && this.booking?.status !== 'CONFIRMED') {
      return false;
    }

    return this.auth.getRole() === 'CLIENT'
      || (this.auth.getRole() === 'PROVIDER' && this.booking.status === 'CONFIRMED');
  }

  bookingStatusClass(status: string | null): string {
    const statusClass = status?.toLowerCase().replaceAll('_', '-') ?? 'unknown';
    return `status-badge status-${statusClass}`;
  }

  bookingStatusLabel(status: string | null): string {
    return status?.replaceAll('_', ' ') ?? 'Unknown';
  }

  openCancellationForm(): void {
    this.isCancellationFormOpen = true;
    this.actionError = '';
    this.actionMessage = '';
  }

  closeCancellationForm(): void {
    if (this.isSubmittingAction) return;
    this.isCancellationFormOpen = false;
    this.actionError = '';
  }

  cancelBooking(reason: string): void {
    const booking = this.booking;
    const currentRole = this.auth.getRole();
    if (!booking || !this.canCancelBooking || this.isSubmittingAction) return;

    const cancellationReason = reason.trim();
    if (!cancellationReason) {
      this.actionError = 'Please provide a reason for cancelling this booking.';
      return;
    }

    this.isSubmittingAction = true;
    this.actionError = '';
    this.actionMessage = '';
    this.http.post(`${this.apiUrl.apiUrl}/api/cancelBooking`, {
      ...booking,
      cancellationReason,
      currentRole,
    }).subscribe({
      next: () => {
        booking.status = 'CANCELLED';
        booking.cancellationReason = cancellationReason;
        this.isCancellationFormOpen = false;
        this.isSubmittingAction = false;
        this.actionMessage = 'Booking cancelled.';
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error cancelling booking:', error);
        this.isSubmittingAction = false;
        this.actionError = 'Could not cancel this booking. Please try again.';
        this.cdr.markForCheck();
      },
    });
  }

  replyBooking(status: 'CONFIRMED' | 'REJECTED'): void {
    const booking = this.booking;
    if (!booking || !this.canReplyToBooking || this.isSubmittingAction) return;

    this.replyConfirmationStatus = status;
    this.actionError = '';
    this.actionMessage = '';
  }

  cancelReplyConfirmation(): void {
    if (this.isSubmittingAction) return;
    this.replyConfirmationStatus = null;
    this.actionError = '';
  }

  confirmReplyBooking(): void {
    const booking = this.booking;
    const status = this.replyConfirmationStatus;
    if (!booking || !status || !this.canReplyToBooking || this.isSubmittingAction) return;

    this.isSubmittingAction = true;
    this.actionError = '';
    this.http.post(`${this.apiUrl.apiUrl}/api/replyBookingRequest`, {
      bookingId: booking.bookingId,
      providerId: booking.providerId,
      currentRole: this.auth.getRole(),
      status,
    }).subscribe({
      next: () => {
        booking.status = status;
        this.isSubmittingAction = false;
        this.replyConfirmationStatus = null;
        this.actionMessage = status === 'CONFIRMED'
          ? 'Booking confirmed.'
          : 'Booking rejected.';
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error replying to booking:', error);
        this.isSubmittingAction = false;
        this.actionError = 'Could not update this booking. Please try again.';
        this.cdr.markForCheck();
      },
    });
  }

  private parseBookingDate(value: Date | string): Date {
    const calendarDate = typeof value === 'string'
      ? /^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.0+)?Z)?$/.exec(value)
      : null;
    let date: Date;
    if (calendarDate) {
      const [year, month, day] = calendarDate.slice(1).map(Number);
      date = new Date(year, month - 1, day);
    } else {
      date = new Date(value);
    }

    if (Number.isNaN(date.getTime())) {
      throw new Error(`Invalid booking date: ${value}`);
    }

    return date;
  }
}
