import { Component } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FindSitterSearchForm } from '../find-sitter/find-sitter-search-form';
import type { SitterSearchFilters } from '../find-sitter/find-sitter-search-form';
import type { KindOfPet, ServiceOption } from '../utils/static-data-cache';

interface SelectedPet {
  id: number | string;
  quantity: number;
}

function isSelectedPet(value: unknown): value is SelectedPet {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const pet = value as Record<string, unknown>;
  return (typeof pet['id'] === 'number' || typeof pet['id'] === 'string')
    && typeof pet['quantity'] === 'number';
}

function parseFiniteNumber(value: string | null): number | null {
  if (value === null || value.trim() === '') {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

@Component({
  selector: 'app-search-sitters',
  imports: [RouterLink, FindSitterSearchForm],
  templateUrl: './search-sitters.html',
  styleUrl: './search-sitters.css',
})
export class SearchSitters {
  searchModalOpen = false;
  sitters: any[] = [];
  kindOfPets: KindOfPet[] = [];
  services: ServiceOption[] = [];
  pets = '';
  address = '';
  service = '';
  startDate = '';
  endDate = '';
  latitude: number | null = null;
  longitude: number | null = null;
  radius = 30;

  constructor(private readonly route: ActivatedRoute, private readonly router: Router) {
    this.pets = this.route.snapshot.queryParamMap.get('pets') ?? '';
    this.address = this.route.snapshot.queryParamMap.get('address') ?? '';
    this.service = this.route.snapshot.queryParamMap.get('service') ?? '';
    this.startDate = this.route.snapshot.queryParamMap.get('startDate') ?? '';
    this.endDate = this.route.snapshot.queryParamMap.get('endDate') ?? '';
    this.latitude = parseFiniteNumber(this.route.snapshot.queryParamMap.get('latitude'));
    this.longitude = parseFiniteNumber(this.route.snapshot.queryParamMap.get('longitude'));
    const radius = parseFiniteNumber(this.route.snapshot.queryParamMap.get('radius'));
    if (radius !== null && radius > 0) {
      this.radius = radius;
    }

    const preload = this.route.snapshot.data['preload'];
    const selectedPets = this.parseSelectedPets();
    this.kindOfPets = preload.kindOfPets.map((pet: KindOfPet) => ({
      ...pet,
      quantity: selectedPets.find(selected => String(selected.id) === String(pet.id))?.quantity ?? 0,
    }));
    this.services = preload.services;

    this.route.data.pipe(takeUntilDestroyed()).subscribe(data => {
      this.sitters = data['preload'].sitters;
    });
  }

  openSearchModal(): void {
    this.searchModalOpen = true;
  }

  closeSearchModal(): void {
    this.searchModalOpen = false;
  }

  private parseSelectedPets(): SelectedPet[] {
    if (!this.pets) {
      return [];
    }

    try {
      const selectedPets: unknown = JSON.parse(this.pets);
      if (!Array.isArray(selectedPets) || !selectedPets.every(isSelectedPet)) {
        throw new TypeError('Expected a list of selected pets');
      }
      return selectedPets;
    } catch (error) {
      console.error('Unable to parse pets from search query', error);
      return [];
    }
  }

  applySearch(filters: SitterSearchFilters): void {
    this.pets = JSON.stringify(filters.pets);
    this.address = filters.address;
    this.service = filters.service;
    this.startDate = filters.startDate;
    this.endDate = filters.endDate;
    this.latitude = filters.latitude ?? null;
    this.longitude = filters.longitude ?? null;
    this.radius = filters.radius ?? this.radius;

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        pets: this.pets,
        address: this.address,
        service: this.service,
        startDate: this.startDate,
        endDate: this.endDate,
        ...(filters.latitude !== undefined && filters.longitude !== undefined ?
           { latitude: filters.latitude, longitude: filters.longitude, radius: filters.radius ?? 30, } : {}),
      },
    });
    this.closeSearchModal();
  }
}