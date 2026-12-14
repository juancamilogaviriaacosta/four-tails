import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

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

  it('should select files without calling the backend', () => {
    const input = document.createElement('input');
    const file = new File(['photo'], 'photo-id.pdf', { type: 'application/pdf' });
    Object.defineProperty(input, 'files', { value: [file] });

    component.onFileSelected('photId', { target: input } as unknown as Event);

    expect(component.selectedFiles.photId).toBe(file);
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

  it('should submit selected files to createProviderRequest', () => {
    component.selectedFiles.photId = new File(['photo'], 'photo-id.pdf');
    component.selectedFiles.policeCheck = new File(['police'], 'police.pdf');
    component.selectedFiles.insurance = new File(['insurance'], 'insurance.pdf');
    component.selectedFiles.selfie = new File(['selfie'], 'selfie.jpg');

    component.submitChecks();

    const request = httpTesting.expectOne('http://localhost:8080/api/createProviderRequest');
    expect(request.request.method).toBe('POST');
    expect(request.request.detectContentTypeHeader()).toBe('application/json');
    expect(request.request.body).toEqual({
      photId: 'photo-id.pdf',
      policeCheck: 'police.pdf',
      insurance: 'insurance.pdf',
      selfie: 'selfie.jpg',
    });

    request.flush(null);
    expect(navigatedTo).toEqual(['/edit-sitter-profile']);
  });
});
