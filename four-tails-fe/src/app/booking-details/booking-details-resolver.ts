import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiUrlService } from '../utils/api-url.service';

export const bookingDetailsResolver: ResolveFn<any> = (route, state) => {
    const http = inject(HttpClient);
    const apiUrl = inject(ApiUrlService);
    const id = route.paramMap.get('id') ?? '';
    return forkJoin({
        booking: http.get(`${apiUrl.apiUrl}/api/getBooking/${id}`, { responseType: 'json' }),
    });
};