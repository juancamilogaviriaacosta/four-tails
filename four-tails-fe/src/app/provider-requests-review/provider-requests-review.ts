import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-provider-requests-review',
  imports: [],
  templateUrl: './provider-requests-review.html',
  styleUrl: './provider-requests-review.css',
})
export class ProviderRequestsReview {
  providerRequests;
  
  constructor(route: ActivatedRoute) {
    this.providerRequests = route.snapshot.data['preload'].providerRequests;
  }
}
