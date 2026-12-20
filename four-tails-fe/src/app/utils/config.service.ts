import { inject, Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { ApiUrlService } from './api-url.service';

export interface AppConfig {
  googleMapsApiKey: string;
  turnstileSiteKey: string;
}

@Injectable({
  providedIn: 'root'
})
export class ConfigService {

  private readonly storageKey = 'app_config';
  private config!: AppConfig;
  private apiUrl = inject(ApiUrlService);

  async load(): Promise<void> {

    try {
      // 1. Obtener configuración remota
      const response = await fetch(`${this.apiUrl.apiUrl}/api/getConfig`, {
        method: 'GET',
        cache: 'no-store'
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const remoteConfig: AppConfig = await response.json();

      this.validateConfig(remoteConfig);

      // 2. Guardar configuración local
      await Preferences.set({
        key: this.storageKey,
        value: JSON.stringify(remoteConfig)
      });

      // 3. Utilizar configuración remota
      this.config = remoteConfig;

      console.log('Remote configuration loaded.');

    } catch (error) {

      console.warn(
        'Could not load remote configuration. Trying local cache.',
        error
      );

      // 4. Intentar recuperar configuración almacenada
      const cached = await Preferences.get({
        key: this.storageKey
      });

      if (!cached.value) {
        throw new Error(
          'Application configuration unavailable. Check your internet connection.'
        );
      }

      const cachedConfig: AppConfig = JSON.parse(cached.value);

      this.validateConfig(cachedConfig);

      this.config = cachedConfig;

      console.log('Local configuration loaded.');
    }
  }

  private validateConfig(config: AppConfig): void {

    if (
      !config ||
      !config.googleMapsApiKey ||
      !config.turnstileSiteKey
    ) {
      throw new Error('Invalid application configuration.');
    }
  }

  get settings(): AppConfig {
    if (!this.config) {
      throw new Error('Configuration not initialized.');
    }

    return this.config;
  }
}