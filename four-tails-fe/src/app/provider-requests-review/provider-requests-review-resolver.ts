import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiUrlService } from '../utils/api-url.service';

export const providerRequestsReviewResolver: ResolveFn<any> = (route, state) => {
    const http = inject(HttpClient);
    const apiUrl = inject(ApiUrlService);
    const pageNumber = route.paramMap.get('pageNumber') ?? '1';
    return forkJoin({
        providerRequests: http.get(`${apiUrl.apiUrl}/api/getProviderRequests/${pageNumber}`, { responseType: 'json' }),
    });
};