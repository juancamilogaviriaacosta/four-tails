import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../utils/auth-service';
import type { BookingDto } from './my-bookings';
import { ApiUrlService } from '../utils/api-url.service';

const toDateParam = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const myBookingsResolver: ResolveFn<{ bookings: BookingDto[] }> = () => {
    const http = inject(HttpClient);
    const auth = inject(AuthService);
    const apiUrl = inject(ApiUrlService);
    const today = new Date();
    const startDate = new Date(today);
    const endDate = new Date(today);
    startDate.setDate(startDate.getDate() - 200);
    endDate.setDate(endDate.getDate() + 200);

    return forkJoin({
        bookings: http.get<BookingDto[]>(`${apiUrl.apiUrl}/api/getBookings/${auth.getUserId()}`,
            {
                params: { role: auth.getRole() + "", startDate: toDateParam(startDate), endDate: toDateParam(endDate) }
            }),
    });
};