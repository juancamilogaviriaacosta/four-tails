import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../utils/auth-service';
import { LoadingService } from '../utils/loading-service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import messagesEn from './messages-en.json';
import messagesEs from './messages-es.json';
import { TurnstileComponent } from '../utils/turnstile.component';
import { Capacitor } from '@capacitor/core';
import { ConfigService } from '../utils/config.service';

@Component({
  selector: 'app-signup',
  imports: [FormsModule, CommonModule, TurnstileComponent],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup {

  private readonly messages = typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('es')
    ? messagesEs
    : messagesEn;

  @Input() modalMode = false;
  @Output() closed = new EventEmitter<void>();
  turnstileToken = signal<string | null>(null);
  turnstileSiteKey;
  readonly isWeb = !Capacitor.isNativePlatform();

  model: any = {
    email: '',
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: '',
  };

  constructor(public router: Router, public auth: AuthService, public loadingService: LoadingService, public configService: ConfigService) {
    this.turnstileSiteKey = configService.settings.turnstileSiteKey;
  }

  onTurnstileTokenChange(token: string | null): void {
    this.turnstileToken.set(token);
  }

  closeSignup() {
    if (this.modalMode) {
      this.closed.emit();
      return;
    }
    this.router.navigate(['/']);
  }

  signUp() {
    if (this.model.password !== this.model.confirmPassword) {
      alert(this.messages.signup.errors.passwordMismatch);
      return;
    }

    const { confirmPassword, ...signUpPayload } = this.model;
    const request = {...signUpPayload, turnstileToken: this.turnstileToken() };
    this.loadingService.show();
    this.auth.signUp(request).subscribe({
      next: (response: any) => {
        if (response?.token) {
          localStorage.setItem('token', response.token);
        }
        this.loadingService.hide();
        this.closeSignup();
        this.router.navigate(['/edit-profile']);
      },
      error: (error: HttpErrorResponse) => {
        this.loadingService.hide();
        const isDuplicateEmail = error.status === 409 || error.error?.code === 'EMAIL_ALREADY_REGISTERED';
        alert(isDuplicateEmail
          ? this.messages.signup.errors.emailAlreadyRegistered
          : this.messages.signup.errors.generic);
      },
    });
  }

}
