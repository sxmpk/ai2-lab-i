import { Component, computed, inject, signal } from '@angular/core';
import { HousingLocation } from '../housing-location/housing-location';
import { Housing } from '../housing';
import { HousingLocationInfo } from '../housinglocation';

@Component({
  selector: 'app-home',
  imports: [HousingLocation],
  template: `
    <section>
      <form (submit)="$event.preventDefault()">
        <input #filter type="text" placeholder="Filter by city" aria-label="Filter by city" />
        <button class="primary" type="button" (click)="filterResults(filter.value)">Search</button>
      </form>
    </section>
    <section class="results">
      @if (loadFailed()) {
        <p>Could not load housing locations.</p>
      }
      @for (housingLocation of filteredLocationList(); track housingLocation.id) {
        <app-housing-location [housingLocation]="housingLocation" />
      }
    </section>
  `,
  styleUrl: './home.css',
})
export class Home {
  private readonly housingService = inject(Housing);
  private readonly housingLocationList = signal<HousingLocationInfo[]>([]);
  private readonly query = signal('');
  protected readonly loadFailed = signal(false);
  protected readonly filteredLocationList = computed(() => {
    const query = this.query();
    return this.housingLocationList().filter((location) =>
      location.city.toLowerCase().includes(query),
    );
  });

  constructor() {
    this.housingService.getAllHousingLocations().then(
      (locations) => this.housingLocationList.set(locations),
      () => this.loadFailed.set(true),
    );
  }

  filterResults(text: string): void {
    this.query.set(text.trim().toLowerCase());
  }
}
