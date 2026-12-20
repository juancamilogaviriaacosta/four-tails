import { Injectable } from '@angular/core';
import { setOptions, importLibrary } from '@googlemaps/js-api-loader';
import { ConfigService } from './config.service';


@Injectable({
  providedIn: 'root'
})
export class GooglePlacesService {

  private initialized = false;
  private initializationPromise?: Promise<void>;

  constructor(
    private configService: ConfigService
  ) {}

  async initialize(): Promise<void> {
    if (this.initialized) return;

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = this.initializeGoogleMaps();

    try {
      await this.initializationPromise;
      this.initialized = true;
    } catch (error) {
      this.initializationPromise = undefined;
      throw error;
    }
  }

  private async initializeGoogleMaps(): Promise<void> {

    const config = this.configService.settings;

    setOptions({
      key: config.googleMapsApiKey,
      v: 'weekly'
    });

    await importLibrary('places');
  }

  async createAutocomplete(): Promise<google.maps.places.PlaceAutocompleteElement> {

    await this.initialize();

    const { PlaceAutocompleteElement } =
      await importLibrary('places') as google.maps.PlacesLibrary;

    const autocomplete = new PlaceAutocompleteElement();

    // Australia and Colombia
    autocomplete.includedRegionCodes = ['au', 'co'];

    autocomplete.placeholder = 'Enter your address...';

    return autocomplete;
  }
}
