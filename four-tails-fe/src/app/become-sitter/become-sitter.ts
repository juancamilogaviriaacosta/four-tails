import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiUrlService } from '../utils/api-url.service';

type ProviderCheckKey = 'photId' | 'policeCheck' | 'insurance' | 'selfie';
const MAX_UPLOAD_SIZE_BYTES = 1024 * 1024;

@Component({
  selector: 'app-become-sitter',
  imports: [],
  templateUrl: './become-sitter.html',
  styleUrl: './become-sitter.css',
})
export class BecomeSitter {
  readonly selectedFiles: Partial<Record<ProviderCheckKey, File>> = {};
  isSubmitting = false;
  submitError = '';

  constructor(
    public cdr: ChangeDetectorRef,
    private readonly http: HttpClient,
    private readonly apiUrl: ApiUrlService,
    private readonly router: Router,
  ) {}

  onFileSelected(check: ProviderCheckKey, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      const selectedSize = Object.entries(this.selectedFiles)
        .filter(([key]) => key !== check)
        .reduce((total, [, selectedFile]) => total + (selectedFile?.size ?? 0), 0);

      if (file.size > MAX_UPLOAD_SIZE_BYTES || selectedSize + file.size > MAX_UPLOAD_SIZE_BYTES) {
        this.submitError = 'The selected files must total no more than 1 MB.';
        input.value = '';
        return;
      }

      this.selectedFiles[check] = file;
      this.submitError = '';
    }

    input.value = '';
  }

  submitChecks(): void {
    const requiredChecks: ProviderCheckKey[] = ['photId', 'policeCheck', 'selfie'];
    const missingChecks = requiredChecks.filter((check) => !this.selectedFiles[check]);

    if (missingChecks.length > 0) {
      this.submitError = 'Select a Photo ID, police check and selfie before submitting.';
      return;
    }

    const totalSize = Object.values(this.selectedFiles)
      .reduce((total, file) => total + (file?.size ?? 0), 0);

    if (totalSize > MAX_UPLOAD_SIZE_BYTES) {
      this.submitError = 'The selected files must total no more than 1 MB.';
      return;
    }

    const providerRequest = {
      photId: this.selectedFiles.photId?.name ?? '',
      policeCheck: this.selectedFiles.policeCheck?.name ?? '',
      insurance: this.selectedFiles.insurance?.name ?? '',
      selfie: this.selectedFiles.selfie?.name ?? '',
    };

    this.isSubmitting = true;
    this.submitError = '';

    this.http.post<void>(`${this.apiUrl.apiUrl}/api/createProviderRequest`, providerRequest).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/edit-sitter-profile']);
        this.cdr.markForCheck();
      },
      error: () => {
        this.isSubmitting = false;
        this.submitError = 'Unable to submit your checks. Please try again.';
        this.cdr.markForCheck();
      },
    });
  }
}
