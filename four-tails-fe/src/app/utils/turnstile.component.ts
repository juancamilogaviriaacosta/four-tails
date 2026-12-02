
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  input,
  output
} from '@angular/core';

interface TurnstileOptions {
  sitekey: string;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact';
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => void;
}

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: TurnstileOptions
  ) => string;

  remove: (widgetId: string) => void;
  reset: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;

@Component({
  selector: 'app-turnstile',
  standalone: true,
  templateUrl: './turnstile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TurnstileComponent implements AfterViewInit, OnDestroy {

  @ViewChild('container', { static: true })
  private container!: ElementRef<HTMLDivElement>;

  siteKey = input.required<string>();

  tokenChange = output<string | null>();

  verificationError = output<void>();

  private widgetId?: string;

  ngAfterViewInit(): void {
    this.initialize();
  }

  private async initialize(): Promise<void> {
    try {
      await this.loadScript();

      if (!this.container.nativeElement.isConnected) {
        return;
      }

      if (!window.turnstile) {
        throw new Error('Turnstile API is unavailable');
      }

      this.widgetId = window.turnstile.render(
        this.container.nativeElement,
        {
          sitekey: this.siteKey(),
          theme: 'auto',
          size: 'normal',

          callback: (token: string) => {
            this.tokenChange.emit(token);
          },

          'expired-callback': () => {
            this.tokenChange.emit(null);
          },

          'error-callback': () => {
            this.tokenChange.emit(null);
            this.verificationError.emit();
          }
        }
      );

    } catch (error) {
      console.error('Turnstile initialization failed:', error);
      this.verificationError.emit();
    }
  }

  private loadScript(): Promise<void> {
    if (window.turnstile) {
      return Promise.resolve();
    }

    if (!scriptPromise) {
      scriptPromise = new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');

        script.src =
          'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

        script.async = true;
        script.defer = true;

        script.onload = () => resolve();

        script.onerror = () => {
          scriptPromise = null;
          reject(new Error('Could not load Cloudflare Turnstile'));
        };

        document.head.appendChild(script);
      });
    }
    return scriptPromise;
  }

  ngOnDestroy(): void {
    if (this.widgetId && window.turnstile) {
      window.turnstile.remove(this.widgetId);
    }
  }
}
