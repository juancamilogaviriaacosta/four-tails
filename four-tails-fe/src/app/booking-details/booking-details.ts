import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-booking-details',
  imports: [],
  templateUrl: './booking-details.html',
  styleUrl: './booking-details.css',
})
export class BookingDetails {
  readonly booking: number;

  constructor(route: ActivatedRoute) {
    this.booking = route.snapshot.data['booking'];
  }
}
