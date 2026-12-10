import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { vi } from 'vitest';

import { SitterDetails } from './sitter-details';
import { AuthService } from '../utils/auth-service';
import { AuthPromptService } from '../utils/auth-prompt-service';

describe('SitterDetails', () => {
  let component: SitterDetails;
  let fixture: ComponentFixture<SitterDetails>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    localStorage.setItem('token', `header.${btoa(JSON.stringify({ id: 1 }))}.signature`);

    await TestBed.configureTestingModule({
      imports: [SitterDetails],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: {
                preload: {
                  sitter: {
                    id: 17,
                    name: 'Maya Watson',
                    fare: 150,
                    serviceFees: [],
                    photos: [],
                  },
                },
              },
              queryParamMap: {
                get: () => null,
              },
            },
          },
        },
      ],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SitterDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.removeItem('token');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('fills missing sitter photos with the available default images', () => {
    expect(component.sitter.photos).toEqual([
      '1-default.png',
      '2-default.png',
      '3-default.png',
      '4-default.png',
      '5-default.png',
    ]);
  });

  it('opens a carousel with all photos and lets the user navigate through them', () => {
    fixture.detectChanges();

    const photoButton = fixture.nativeElement.querySelector('.photo-count') as HTMLButtonElement;
    expect(photoButton.textContent).toContain('5 photos');
    photoButton.click();
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog.textContent).toContain('1 / 5');
    expect((dialog.querySelector('img') as HTMLImageElement).getAttribute('src')).toBe('1-default.png');

    (dialog.querySelector('[aria-label="Previous photo"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(dialog.textContent).toContain('5 / 5');
    expect((dialog.querySelector('img') as HTMLImageElement).getAttribute('src')).toBe('5-default.png');

    (dialog.querySelector('[aria-label="Next photo"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(dialog.textContent).toContain('1 / 5');

    (dialog.querySelector('[aria-label="Next photo"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(dialog.textContent).toContain('2 / 5');
    expect((dialog.querySelector('img') as HTMLImageElement).getAttribute('src')).toBe('2-default.png');

    (dialog.querySelector('[aria-label="Close photos"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('opens the confirmation and cancels without requesting a booking', () => {
    component.requestBooking();
    expect(component.bookingConfirmationOpen).toBe(true);

    component.cancelBooking();
    expect(component.bookingConfirmationOpen).toBe(false);
    expect(component.bookingRequested).toBe(false);
  });

  it('shows an error instead of booking confirmation for providers', async () => {
    vi.spyOn(TestBed.inject(AuthService), 'getRole').mockReturnValue('PROVIDER');

    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.request-button') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(component.providerBookingErrorOpen).toBe(true);
    expect(component.bookingConfirmationOpen).toBe(false);

    expect(fixture.nativeElement.textContent).toContain(
      'Providers cannot book services. Please sign in with a client account to request a booking.',
    );
    httpTestingController.expectNone('/api/confirmBooking');

    (fixture.nativeElement.querySelector('.booking-modal-cancel') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(component.providerBookingErrorOpen).toBe(false);
  });

  it('sends the booking details and confirms only after the API succeeds', () => {
    component.requestBooking();
    component.confirmBooking();

    const request = httpTestingController.expectOne('/api/confirmBooking');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      clientId: 1,
      providerId: 17,
      serviceId: '',
      startDate: `${component.startDate}T00:00:00Z`,
      endDate: `${component.endDate}T00:00:00Z`,
      fare: 150,
      pets: '',
      address: '',
      notes: '',
    });
    expect(component.bookingRequested).toBe(false);

    request.flush({});

    expect(component.bookingConfirmationOpen).toBe(false);
    expect(component.bookingRequested).toBe(true);
  });

  it('prompts unauthenticated users to log in or sign up instead of booking', () => {
    localStorage.removeItem('token');
    const authPrompt = TestBed.inject(AuthPromptService);
    const promptSpy = vi.spyOn(authPrompt, 'showWarningAndHighlightLoginAndSignUp');
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    component.requestBooking();

    component.confirmBooking();

    expect(promptSpy).toHaveBeenCalledOnce();
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
    expect(component.bookingConfirmationOpen).toBe(false);
    expect(component.bookingRequested).toBe(false);
    httpTestingController.expectNone('/api/confirmBooking');
    scrollSpy.mockRestore();
  });
});
