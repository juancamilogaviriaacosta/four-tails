import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FindSitterSearchForm } from './find-sitter-search-form';

describe('FindSitterSearchForm', () => {
  let fixture: ComponentFixture<FindSitterSearchForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FindSitterSearchForm],
    }).compileComponents();

    fixture = TestBed.createComponent(FindSitterSearchForm);
    fixture.detectChanges();
  });

  it('marks required fields invalid after an empty submission', () => {
    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    const address: HTMLInputElement = fixture.nativeElement.querySelector('#your-address');
    const service: HTMLSelectElement = fixture.nativeElement.querySelector('#service');
    const petPicker: HTMLButtonElement = fixture.nativeElement.querySelector('.pet-picker-trigger');

    expect(address.classList.contains('ng-invalid')).toBe(true);
    expect(address.classList.contains('ng-touched')).toBe(true);
    expect(service.classList.contains('ng-invalid')).toBe(true);
    expect(petPicker.classList.contains('invalid')).toBe(true);
  });

  it('updates the search radius from its dedicated modal', () => {
    const component = fixture.componentInstance;
    component.latitude = 1;
    component.longitude = 2;
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.edit-radius-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeTruthy();

    const radiusInput = fixture.nativeElement.querySelector('#search-radius') as HTMLInputElement;
    radiusInput.value = '0';
    radiusInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('.radius-modal-save') as HTMLButtonElement).disabled).toBe(true);

    radiusInput.value = '45.5';
    radiusInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(component.radiusDraft).toBe(45.5);
    (fixture.nativeElement.querySelector('.radius-modal-save') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(component.radius).toBe(45.5);
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('discards radius changes when the modal is cancelled', () => {
    const component = fixture.componentInstance;
    component.latitude = 1;
    component.longitude = 2;
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.edit-radius-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    const radiusInput = fixture.nativeElement.querySelector('#search-radius') as HTMLInputElement;
    radiusInput.value = '45.5';
    radiusInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.radius-modal-cancel') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(component.radius).toBe(30);
  });
});
