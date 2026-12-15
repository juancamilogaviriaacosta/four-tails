import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiUrlService } from '../utils/api-url.service';

export const becomeSitterResolver: ResolveFn<any> = (route, state) => {
    const http = inject(HttpClient);
    const apiUrl = inject(ApiUrlService);
    return forkJoin({
        providerRequest: http.get(`${apiUrl.apiUrl}/api/getProviderRequest`, { responseType: 'json' }),
    });
};