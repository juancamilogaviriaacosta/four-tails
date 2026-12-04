import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { BookingDetails } from './booking-details';

describe('BookingDetails', () => {
  let component: BookingDetails;
  let fixture: ComponentFixture<BookingDetails>;
  const bookingId = 5;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingDetails],
      providers: [{
        provide: ActivatedRoute,
        useValue: { snapshot: { data: { bookingId } } },
      }],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('reads only the booking id from router navigation state', () => {
    expect(component.bookingId).toBe(bookingId);
  });
});
