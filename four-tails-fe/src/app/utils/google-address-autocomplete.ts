import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { GooglePlacesService } from './google-places.service';



@Component({
  selector: 'app-google-address-autocomplete',
  standalone: true,
  template: `
    <div #autocompleteContainer></div>
  `
})
export class GoogleAddressAutocomplete implements OnInit {

  @Input() address = '';
  @ViewChild('autocompleteContainer', { static: true }) container!: ElementRef<HTMLDivElement>;
  @Output() addressSelected = new EventEmitter<any>();

  constructor(private googlePlaces: GooglePlacesService) {
  }

  async ngOnInit(): Promise<void> {
    try {
      const autocomplete = await this.googlePlaces.createAutocomplete();
      autocomplete.value = this.address;

      autocomplete.addEventListener(
        'gmp-select',
        async (event: Event) => {
          const { placePrediction } = event as unknown as { placePrediction: google.maps.places.PlacePrediction;};
          const place = placePrediction.toPlace();

          await place.fetchFields({
            fields: [
              'formattedAddress',
              'addressComponents',
              'location'
            ]
          });

          const address = {
            formattedAddress: place.formattedAddress,
            latitude: place.location?.lat(),
            longitude: place.location?.lng(),
            components: place.addressComponents
          };

          this.addressSelected.emit(address);
        }
      );

      this.container.nativeElement.appendChild(
        autocomplete
      );

    } catch (error) {
      console.error('Google Places error:', error);
    }
  }
}
