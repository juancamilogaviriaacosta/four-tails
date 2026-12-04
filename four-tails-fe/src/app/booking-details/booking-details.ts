import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

interface BookingDetailsData {
  bookingId: number;
  clientName: string | null;
  providerName: string | null;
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

  constructor(route: ActivatedRoute) {
    this.booking = route.snapshot.data['preload']?.booking ?? null;
  }

  bookingStatusClass(status: string | null): string {
    const statusClass = status?.toLowerCase().replaceAll('_', '-') ?? 'unknown';
    return `status-badge status-${statusClass}`;
  }

  bookingStatusLabel(status: string | null): string {
    return status?.replaceAll('_', ' ') ?? 'Unknown';
  }
}
