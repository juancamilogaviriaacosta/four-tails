import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { SearchSitters } from './search-sitters';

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

  it('passes the selected radius and location to the edit-search form', () => {
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.edit-search-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.location-radius-summary')?.textContent).toContain('42.5 km radius');
    (fixture.nativeElement.querySelector('.edit-radius-button') as HTMLButtonElement).click();
    fixture.detectChanges();

    const radiusInput: HTMLInputElement = fixture.nativeElement.querySelector('#search-radius');
    expect(radiusInput.value).toBe('42.5');
  });
});
