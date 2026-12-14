import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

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

interface DocumentPreview {
  title: string;
  source: string;
}

@Component({
  selector: 'app-provider-requests-review',
  imports: [DatePipe],
  templateUrl: './provider-requests-review.html',
  styleUrl: './provider-requests-review.css',
})
export class ProviderRequestsReview {
  readonly pageSize = 5;
  currentPage = 1;
  providerRequests: ProviderRequest[];
  selectedDocument: DocumentPreview | null = null;

  constructor(route: ActivatedRoute) {
    this.providerRequests = route.snapshot.data['preload'].providerRequests ?? [];
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.providerRequests.length / this.pageSize));
  }

  get visibleRequests(): ProviderRequest[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.providerRequests.slice(start, start + this.pageSize);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  approveRequest(request: ProviderRequest): void {
    request.status = 'COMPLETED';
  }

  rejectRequest(request: ProviderRequest): void {
    request.status = 'REJECTED';
  }

  openDocument(title: string, value: string): void {
    const source = this.buildImageSource(value);

    if (source) {
      this.selectedDocument = { title, source };
    }
  }

  closeDocument(): void {
    this.selectedDocument = null;
  }

  private buildImageSource(value: string): string {
    const normalizedValue = value?.trim();

    if (!normalizedValue) {
      return '';
    }

    if (normalizedValue.startsWith('data:image/')) {
      return normalizedValue;
    }

    const mimeType = normalizedValue.startsWith('iVBORw0KGgo')
      ? 'image/png'
      : normalizedValue.startsWith('/9j/')
        ? 'image/jpeg'
        : normalizedValue.startsWith('R0lGOD')
          ? 'image/gif'
          : 'image/jpeg';

    return `data:${mimeType};base64,${normalizedValue}`;
  }
}
