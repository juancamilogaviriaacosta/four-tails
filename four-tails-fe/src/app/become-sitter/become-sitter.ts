import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiUrlService } from '../utils/api-url.service';

type ProviderCheckKey = 'photId' | 'policeCheck' | 'insurance' | 'selfie';
const MAX_UPLOAD_SIZE_BYTES = 1024 * 1024;

interface ProviderRequest {
  id: number;
  createdAt: string;
  updatedAt: string;
  userName: string;
  photId: string;
  policeCheck: string;
  insurance: string;
  selfie: string;
  status: string;
}

interface CheckDocumentPreview {
  title: string;
  source: string;
}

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
  providerRequest: ProviderRequest | null;
  selectedDocument: CheckDocumentPreview | null = null;

  constructor(
    public cdr: ChangeDetectorRef,
    private ar: ActivatedRoute, 
    private readonly http: HttpClient,
    private readonly apiUrl: ApiUrlService,
    private readonly router: Router,
  ) {
    this.providerRequest = this.ar.snapshot.data['preload'].providerRequest ?? null;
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
    const missingChecks = requiredChecks.filter(
      (check) => !this.selectedFiles[check] && !this.hasExistingCheck(check),
    );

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
        id: this.providerRequest?.id,
        photId: await this.getCheckValue('photId'),
        policeCheck: await this.getCheckValue('policeCheck'),
        insurance: await this.getCheckValue('insurance'),
        selfie: await this.getCheckValue('selfie'),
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

  hasExistingCheck(check: ProviderCheckKey): boolean {
    return Boolean(this.providerRequest?.[check]);
  }

  hasCheckFile(check: ProviderCheckKey): boolean {
    return Boolean(this.selectedFiles[check] || this.hasExistingCheck(check));
  }

  getUploadLabel(check: ProviderCheckKey): string {
    return this.hasExistingCheck(check) ? 'Replace' : 'Upload';
  }

  async viewCheck(check: ProviderCheckKey): Promise<void> {
    try {
      const source = this.buildDocumentSource(await this.getCheckValue(check));
      if (source) {
        this.selectedDocument = { title: this.getCheckTitle(check), source };
      }
    } catch {
      this.submitError = 'Unable to read your check. Please try again.';
    }
    this.cdr.markForCheck();
  }

  closeDocument(): void {
    this.selectedDocument = null;
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  private async getCheckValue(check: ProviderCheckKey): Promise<string> {
    const selectedFile = this.selectedFiles[check];

    if (selectedFile) {
      return this.fileToBase64(selectedFile);
    }

    return this.providerRequest?.[check] ?? '';
  }

  private buildDocumentSource(value: string): string {
    const normalizedValue = value?.trim();

    if (!normalizedValue) {
      return '';
    }

    if (normalizedValue.startsWith('data:')) {
      return normalizedValue;
    }

    const mimeType = normalizedValue.startsWith('JVBERi0')
      ? 'application/pdf'
      : normalizedValue.startsWith('iVBORw0KGgo')
        ? 'image/png'
        : normalizedValue.startsWith('/9j/')
          ? 'image/jpeg'
          : normalizedValue.startsWith('R0lGOD')
            ? 'image/gif'
            : 'image/jpeg';

    return `data:${mimeType};base64,${normalizedValue}`;
  }

  private getCheckTitle(check: ProviderCheckKey): string {
    const titles: Record<ProviderCheckKey, string> = {
      photId: 'Photo ID',
      policeCheck: 'Police check',
      insurance: 'Insurance',
      selfie: 'Selfie',
    };

    return titles[check];
  }
}
