import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';

import { BecomeSitter } from './become-sitter';
import { ApiUrlService } from '../utils/api-url.service';

describe('BecomeSitter', () => {
  let component: BecomeSitter;
  let fixture: ComponentFixture<BecomeSitter>;
  let httpTesting: HttpTestingController;
  let navigatedTo: unknown[] | undefined;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BecomeSitter],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ApiUrlService,
          useValue: { apiUrl: 'http://localhost:8080' },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: {
                preload: {
                  providerRequest: null,
                },
              },
            },
          },
        },
        {
          provide: Router,
          useValue: {
            navigate: (commands: unknown[]) => {
              navigatedTo = commands;
              return Promise.resolve(true);
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BecomeSitter);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should label upload buttons based on existing checks', () => {
    expect(component.getUploadLabel('photId')).toBe('Upload');
    expect(component.getUploadLabel('policeCheck')).toBe('Upload');
    expect(component.getUploadLabel('insurance')).toBe('Upload');
    expect(component.getUploadLabel('selfie')).toBe('Upload');

    component.providerRequest = {
      id: 9,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      userName: 'Test User',
      photId: 'data:image/jpeg;base64,photo',
      policeCheck: '',
      insurance: 'data:application/pdf;base64,insurance',
      selfie: '',
      status: 'CHECKING',
    };

    expect(component.getUploadLabel('photId')).toBe('Replace');
    expect(component.getUploadLabel('policeCheck')).toBe('Upload');
    expect(component.getUploadLabel('insurance')).toBe('Replace');
    expect(component.getUploadLabel('selfie')).toBe('Upload');
  });

  it('should select files without calling the backend', () => {
    const input = document.createElement('input');
    const file = new File(['photo'], 'photo-id.pdf', { type: 'application/pdf' });
    Object.defineProperty(input, 'files', { value: [file] });

    component.onFileSelected('photId', { target: input } as unknown as Event);

    expect(component.selectedFiles.photId).toBe(file);
    expect(component.hasCheckFile('photId')).toBe(true);
    httpTesting.expectNone('http://localhost:8080/api/createProviderRequest');
  });

  it('should reject a file larger than the upload limit', () => {
    const input = document.createElement('input');
    const file = new File([new Uint8Array(1024 * 1024 + 1)], 'large.pdf');
    Object.defineProperty(input, 'files', { value: [file] });

    component.onFileSelected('photId', { target: input } as unknown as Event);

    expect(component.selectedFiles.photId).toBeUndefined();
    expect(component.submitError).toContain('1 MB');
    httpTesting.expectNone('http://localhost:8080/api/createProviderRequest');
  });

  it('should reject files whose total size exceeds the upload limit', () => {
    component.selectedFiles.photId = new File([new Uint8Array(600 * 1024)], 'photo-id.pdf');
    component.selectedFiles.policeCheck = new File([new Uint8Array(500 * 1024)], 'police.pdf');
    component.selectedFiles.selfie = new File(['selfie'], 'selfie.jpg');

    component.submitChecks();

    expect(component.submitError).toContain('1 MB');
    httpTesting.expectNone('http://localhost:8080/api/createProviderRequest');
  });

  it('should submit selected files as base64 to createProviderRequest', async () => {
    component.selectedFiles.photId = new File(['photo'], 'photo-id.pdf');
    component.selectedFiles.policeCheck = new File(['police'], 'police.pdf');
    component.selectedFiles.insurance = new File(['insurance'], 'insurance.pdf');
    component.selectedFiles.selfie = new File(['selfie'], 'selfie.jpg');

    await component.submitChecks();

    const request = httpTesting.expectOne('http://localhost:8080/api/createProviderRequest');
    expect(request.request.method).toBe('POST');
    expect(request.request.detectContentTypeHeader()).toBe('application/json');
    expect(request.request.body.photId).toMatch(/^data:[^;]+;base64,/);
    expect(request.request.body.policeCheck).toMatch(/^data:[^;]+;base64,/);
    expect(request.request.body.insurance).toMatch(/^data:[^;]+;base64,/);
    expect(request.request.body.selfie).toMatch(/^data:[^;]+;base64,/);

    request.flush(null);
    expect(navigatedTo).toEqual(['/edit-sitter-profile']);
  });

  it('should keep existing checks and replace only the selected file', async () => {
    component.providerRequest = {
      id: 9,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      userName: 'Test User',
      photId: 'data:image/jpeg;base64,existing-photo',
      policeCheck: 'data:application/pdf;base64,existing-police',
      insurance: 'data:application/pdf;base64,existing-insurance',
      selfie: 'data:image/jpeg;base64,existing-selfie',
      status: 'CHECKING',
    };
    component.selectedFiles.photId = new File(['replacement-photo'], 'photo-id.jpg');

    await component.submitChecks();

    const request = httpTesting.expectOne('http://localhost:8080/api/createProviderRequest');
    expect(request.request.body.id).toBe(9);
    expect(request.request.body.photId).toMatch(/^data:[^;]+;base64,/);
    expect(request.request.body.policeCheck).toBe('data:application/pdf;base64,existing-police');
    expect(request.request.body.insurance).toBe('data:application/pdf;base64,existing-insurance');
    expect(request.request.body.selfie).toBe('data:image/jpeg;base64,existing-selfie');

    request.flush(null);
  });

  it('should reconstruct a raw base64 image in the document modal', async () => {
    component.providerRequest = {
      id: 9,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      userName: 'Test User',
      photId: '/9j/4AAQSkZJRgABAQ',
      policeCheck: '',
      insurance: '',
      selfie: '',
      status: 'CHECKING',
    };

    await component.viewCheck('photId');

    expect(component.selectedDocument).toEqual({
      title: 'Photo ID',
      source: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ',
    });

    component.closeDocument();
    expect(component.selectedDocument).toBeNull();
  });

  it('should show the selected replacement in the document modal', async () => {
    component.providerRequest = {
      id: 9,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      userName: 'Test User',
      photId: 'data:image/jpeg;base64,existing-photo',
      policeCheck: '',
      insurance: '',
      selfie: '',
      status: 'CHECKING',
    };
    component.selectedFiles.photId = new File(['replacement-photo'], 'photo-id.jpg', {
      type: 'image/jpeg',
    });

    await component.viewCheck('photId');

    expect(component.selectedDocument?.title).toBe('Photo ID');
    expect(component.selectedDocument?.source).toMatch(/^data:image\/jpeg;base64,/);
    expect(component.selectedDocument?.source).not.toContain('existing-photo');
  });
});
