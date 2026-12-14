import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { ProviderRequestsReview } from './provider-requests-review';

describe('ProviderRequestsReview', () => {
  let component: ProviderRequestsReview;
  let fixture: ComponentFixture<ProviderRequestsReview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProviderRequestsReview],
      providers: [{
        provide: ActivatedRoute,
        useValue: {
          snapshot: {
            data: {
              preload: {
                providerRequests: Array.from({ length: 6 }, (_, index) => ({
                  id: index + 1,
                  createdAt: '2026-01-01T10:00:00Z',
                  updatedAt: '2026-01-01T10:00:00Z',
                  userName: `Provider ${index + 1}`,
                  photId: 'photo-id',
                  policeCheck: 'police-check',
                  insurance: 'insurance',
                  selfie: 'selfie',
                  status: 'PENDING',
                })),
              },
            },
          },
        },
      }],
    }).compileComponents();

    fixture = TestBed.createComponent(ProviderRequestsReview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should paginate provider requests', () => {
    expect(component.visibleRequests.length).toBe(5);

    component.goToPage(2);

    expect(component.visibleRequests.length).toBe(1);
  });

  it('should open and close a base64 document preview', () => {
    component.openDocument('Photo ID', 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB');

    expect(component.selectedDocument?.title).toBe('Photo ID');
    expect(component.selectedDocument?.source).toBe(
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
    );

    component.closeDocument();

    expect(component.selectedDocument).toBeNull();
  });

  it('should approve and reject provider requests', () => {
    const request = component.providerRequests[0];

    component.approveRequest(request);
    expect(request.status).toBe('COMPLETED');

    component.rejectRequest(request);
    expect(request.status).toBe('REJECTED');
  });
});
