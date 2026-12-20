import { Injectable } from '@angular/core';
import { setOptions, importLibrary } from '@googlemaps/js-api-loader';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GooglePlacesService {

  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    setOptions({
      key: environment.googleMapsApiKey,
      v: 'weekly'
    });

    await importLibrary('places');

    this.initialized = true;
  }

  async createAutocomplete(): Promise<google.maps.places.PlaceAutocompleteElement> {
    await this.initialize();
    const { PlaceAutocompleteElement } = await importLibrary('places') as google.maps.PlacesLibrary;
    const autocomplete = new PlaceAutocompleteElement();

    // Solo Australia
    autocomplete.includedRegionCodes = ['au', 'co'];
    autocomplete.placeholder = 'Enter your address...';
    return autocomplete;
  }
}
