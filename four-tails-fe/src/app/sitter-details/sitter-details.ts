import { ChangeDetectorRef, Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Utils } from '../utils/utils';
import { ActivatedRoute } from '@angular/router';
import { TimeAgoPipe } from '../utils/time-ago.pipe';
import { AuthService } from '../utils/auth-service';
import { AuthPromptService } from '../utils/auth-prompt-service';
import { ApiUrlService } from '../utils/api-url.service';
import { LoadingService } from '../utils/loading-service';

const DEFAULT_PHOTOS = [
  '1-default.png',
  '2-default.png',
  '3-default.png',
  '4-default.png',
  '5-default.png',
];

@Component({
  selector: 'app-sitter-details',
  imports: [FormsModule, TimeAgoPipe],
  templateUrl: './sitter-details.html',
  styleUrl: './sitter-details.css',
})
export class SitterDetails {
  startDate = '';
  endDate = '';
  bookingConfirmationOpen = false;
  providerBookingErrorOpen = false;
  bookingRequested = false;
  bookingError = '';
  photoModalOpen = false;
  activePhotoIndex = 0;
  sitter: any;
  pets = '';
  address = '';
  service = '';

  constructor(
    private ar: ActivatedRoute,
    private http: HttpClient,
    private cd: ChangeDetectorRef,
    private auth: AuthService,
    private authPrompt: AuthPromptService,
    private apiUrl: ApiUrlService,
    private loadingService: LoadingService,
  ) {
    
    const queryParams = this.ar.snapshot.queryParamMap;
    this.pets = queryParams.get('pets') ?? '';
    this.address = queryParams.get('address') ?? '';
    this.service = queryParams.get('service') ?? '';

    const sitter = this.ar.snapshot.data['preload'].sitter;
    const matchingServiceFee = sitter.serviceFees.find((fee: any) => fee.serviceId == this.service);
    const photos: string[] = [...(sitter.photos ?? [])];
    for (const defaultPhoto of DEFAULT_PHOTOS.slice(photos.length)) {
      photos.push(defaultPhoto);
    }
    this.sitter = { ...sitter, photos, feeToDisplay: matchingServiceFee?.amount ?? 0 };

    const today = new Date();
    this.startDate = queryParams.get('startDate') ?? Utils.toDateInputValue(today);

    const checkout = new Date(today);
    checkout.setDate(checkout.getDate() + 4);
    this.endDate = queryParams.get('endDate') ?? Utils.toDateInputValue(checkout);
  }

  openPhotoModal(): void {
    this.activePhotoIndex = 0;
    this.photoModalOpen = true;
  }

  closePhotoModal(): void {
    this.photoModalOpen = false;
  }

  showPreviousPhoto(): void {
    const photoCount = this.sitter.photos.length;
    if (photoCount === 0) return;
    this.activePhotoIndex = (this.activePhotoIndex - 1 + photoCount) % photoCount;
  }

  showNextPhoto(): void {
    const photoCount = this.sitter.photos.length;
    if (photoCount === 0) return;
    this.activePhotoIndex = (this.activePhotoIndex + 1) % photoCount;
  }

  requestBooking(): void {
    this.bookingError = '';
    if (this.auth.getRole() === 'PROVIDER') {
      this.providerBookingErrorOpen = true;
      return;
    }

    this.bookingConfirmationOpen = true;
  }

  closeProviderBookingError(): void {
    this.providerBookingErrorOpen = false;
  }

  cancelBooking(): void {
    this.bookingConfirmationOpen = false;
  }

  confirmBooking(): void {
    if (this.auth.getUserId()) {
      this.loadingService.show();
      this.http.post(`${this.apiUrl.apiUrl}/api/confirmBooking`, {
        clientId : this.auth.getUserId(),
        providerId: this.sitter.id,
        serviceId: this.service,
        startDate: `${this.startDate}T00:00:00Z`,
        endDate: `${this.endDate}T00:00:00Z`,
        fee: this.sitter.feeToDisplay,
        pets: this.pets,
        address: this.address,
        notes: '',
      }).subscribe({
        next: () => {
          this.bookingConfirmationOpen = false;
          this.bookingRequested = true;
          this.loadingService.hide();
          this.cd.detectChanges();
        },
        error: (error) => {
          console.error('Error confirming booking:', error);
          this.bookingError = 'Could not submit the booking request. Please try again.';
          this.loadingService.hide();
          this.cd.detectChanges();
        },
      });
    } else {
      this.bookingConfirmationOpen = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.authPrompt.showWarningAndHighlightLoginAndSignUp();
    }
  }
}
