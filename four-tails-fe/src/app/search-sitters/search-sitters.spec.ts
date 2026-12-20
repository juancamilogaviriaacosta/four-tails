import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { SearchSitters } from './search-sitters';
import { GooglePlacesService } from '../utils/google-places.service';

describe('SearchSitters', () => {
  let component: SearchSitters;
  let fixture: ComponentFixture<SearchSitters>;

  beforeEach(async () => {
    const preload = {
      sitters: [],
      kindOfPets: [{ id: 1, name: 'Dog', quantity: 0 }],
      services: [{ id: 'walking', name: 'Walking' }],
    };

    await TestBed.configureTestingModule({
      imports: [SearchSitters],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ preload }),
            snapshot: {
              data: { preload },
              queryParamMap: {
                get: (name: string) => ({
                  pets: '[{"id":1,"quantity":2}]',
                  address: 'Toowoomba',
                  service: 'walking',
                  startDate: '2026-10-27',
                  endDate: '2026-10-31',
                  latitude: '-27.56',
                  longitude: '151.95',
                  radius: '42.5',
                })[name] ?? null,
              },
            },
          },
        },
        {
          provide: GooglePlacesService,
          useValue: {
            createAutocomplete: vi.fn().mockImplementation(async () =>
              document.createElement('gmp-place-autocomplete') as unknown as
                Awaited<ReturnType<GooglePlacesService['createAutocomplete']>>
            ),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchSitters);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('initializes the search fields from URL query parameters', () => {
    expect(component.pets).toBe('[{"id":1,"quantity":2}]');
    expect(component.address).toBe('Toowoomba');
    expect(component.service).toBe('walking');
    expect(component.startDate).toBe('2026-10-27');
    expect(component.endDate).toBe('2026-10-31');
    expect(component.latitude).toBe(-27.56);
    expect(component.longitude).toBe(151.95);
    expect(component.radius).toBe(42.5);
    expect(component.kindOfPets[0].quantity).toBe(2);
    expect(component.services).toEqual([{ id: 'walking', name: 'Walking' }]);
  });

  it('passes the selected radius and location to the edit-search form', async () => {
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.edit-search-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    const addressAutocomplete = fixture.nativeElement.querySelector(
      'gmp-place-autocomplete',
    ) as (HTMLElement & { value: string }) | null;
    expect(addressAutocomplete?.value).toBe('Toowoomba');
    expect(fixture.nativeElement.querySelector('.location-radius-summary')?.textContent).toContain('42.5 km radius');
    (fixture.nativeElement.querySelector('.edit-radius-button') as HTMLButtonElement).click();
    fixture.detectChanges();

    const radiusInput: HTMLInputElement = fixture.nativeElement.querySelector('#search-radius');
    expect(radiusInput.value).toBe('42.5');
  });
});
