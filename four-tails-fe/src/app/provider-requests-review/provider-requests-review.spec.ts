import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProviderRequestsReview } from './provider-requests-review';

describe('ProviderRequestsReview', () => {
  let component: ProviderRequestsReview;
  let fixture: ComponentFixture<ProviderRequestsReview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProviderRequestsReview],
    }).compileComponents();

    fixture = TestBed.createComponent(ProviderRequestsReview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
