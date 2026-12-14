import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiUrlService } from '../utils/api-url.service';

type ProviderCheckKey = 'photId' | 'policeCheck' | 'insurance' | 'selfie';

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
    private readonly http: HttpClient,
    private readonly apiUrl: ApiUrlService,
    private readonly router: Router,
  ) {}

  onFileSelected(check: ProviderCheckKey, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.selectedFiles[check] = file;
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

    const formData = new FormData();
    for (const [check, file] of Object.entries(this.selectedFiles)) {
      if (file) {
        formData.append(check, file);
      }
    }

    this.isSubmitting = true;
    this.submitError = '';

    this.http.post<void>(`${this.apiUrl.apiUrl}/api/submitChecks`, formData).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/edit-sitter-profile']);
      },
      error: () => {
        this.isSubmitting = false;
        this.submitError = 'Unable to submit your checks. Please try again.';
      },
    });
  }
}
