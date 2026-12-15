import { Routes } from '@angular/router';
import { MainServices } from './main-services/main-services';
import { Login } from './login/login';
import { FindSitter } from './find-sitter/find-sitter';
import { SearchSitters } from './search-sitters/search-sitters';
import { SitterDetails } from './sitter-details/sitter-details';
import { Messages } from './messages/messages';
import { EditProfile } from './edit-profile/edit-profile';
import { BecomeSitter } from './become-sitter/become-sitter';
import { SitterDashboard } from './sitter-dashboard/sitter-dashboard';
import { MyBookings } from './my-bookings/my-bookings';
import { PetMarket } from './pet-market/pet-market';
import { MyOrders } from './my-orders/my-orders';
import { Notifications } from './notifications/notifications';
import { authGuard } from './utils/auth-guard';
import { findSitterResolver } from './find-sitter/find-sitter-resolver';
import { searchSittersResolver } from './search-sitters/search-sitters-resolver';
import { sitterDetailResolver } from './sitter-details/sitter-detail-resolver';
import { myBookingsResolver } from './my-bookings/my-bookings-resolver';
import { editProfileResolver } from './edit-profile/edit-profile-resolver';
import { notificationsResolver } from './notifications/notifications-resolver';
import { EditSitterProfile } from './edit-sitter-profile/edit-sitter-profile';
import { editSitterProfileResolver } from './edit-sitter-profile/edit-sitter-profile-resolver';
import { bookingDetailsResolver } from './booking-details/booking-details-resolver';
import { BookingDetails } from './booking-details/booking-details';
import { AdminPanel } from './admin-panel/admin-panel';
import { ProviderRequestsReview } from './provider-requests-review/provider-requests-review';
import { providerRequestsReviewResolver } from './provider-requests-review/provider-requests-review-resolver';
import { ManageServices } from './manage-services/manage-services';
import { becomeSitterResolver } from './become-sitter/become-sitter-resolver';

export const routes: Routes = [
    { path: '', component: MainServices  },
    { path: 'find-sitter', component: FindSitter, resolve: { preload: findSitterResolver } },
    { path: 'search-sitters', component: SearchSitters, resolve: { preload: searchSittersResolver }, runGuardsAndResolvers: 'paramsOrQueryParamsChange' },
    { path: 'sitter-details/:id', component: SitterDetails, resolve: { preload: sitterDetailResolver } },
    { path: 'messages', component: Messages },
    { path: 'notifications', component: Notifications, canActivate: [authGuard], resolve: { preload: notificationsResolver } },
    { path: 'edit-profile', component: EditProfile, canActivate: [authGuard], resolve: { preload: editProfileResolver }},
    { path: 'become-sitter', component: BecomeSitter, canActivate: [authGuard], resolve: { preload: becomeSitterResolver } },
    { path: 'sitter-dashboard', component: SitterDashboard },
    { path: 'my-bookings', component: MyBookings, canActivate: [authGuard], resolve: { preload: myBookingsResolver } },
    { path: 'booking-details/:id', component: BookingDetails, canActivate: [authGuard], resolve: { preload: bookingDetailsResolver } },
    { path: 'pet-market', component: PetMarket },
    { path: 'my-orders', component: MyOrders },
    { path: 'edit-sitter-profile', component: EditSitterProfile, canActivate: [authGuard], resolve: { preload: editSitterProfileResolver} },
    { path: 'admin-panel', component: AdminPanel, canActivate: [authGuard] },
    { path: 'manage-services', component: ManageServices },
    { path: 'provider-requests-review', component: ProviderRequestsReview, canActivate: [authGuard], resolve: { preload: providerRequestsReviewResolver} },
];
