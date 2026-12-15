import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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
  providerRequest;

  constructor(
    public cdr: ChangeDetectorRef,
    private ar: ActivatedRoute, 
    private readonly http: HttpClient,
    private readonly apiUrl: ApiUrlService,
    private readonly router: Router,
  ) {
    this.providerRequest = this.ar.snapshot.data['preload'].providerRequest;
  }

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

  async submitChecks(): Promise<void> {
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

    this.isSubmitting = true;
    this.submitError = '';

    try {
      const providerRequest = {
        photId: await this.fileToBase64(this.selectedFiles.photId!),
        policeCheck: await this.fileToBase64(this.selectedFiles.policeCheck!),
        insurance: this.selectedFiles.insurance
          ? await this.fileToBase64(this.selectedFiles.insurance)
          : '',
        selfie: await this.fileToBase64(this.selectedFiles.selfie!),
      };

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
    } catch {
      this.isSubmitting = false;
      this.submitError = 'Unable to read your checks. Please try again.';
      this.cdr.markForCheck();
    }
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }
}
