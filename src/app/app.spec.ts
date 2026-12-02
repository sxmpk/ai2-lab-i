import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

const locations = [
  { id: 0, name: 'Acme Fresh Start Housing', city: 'Chicago', state: 'IL' },
  { id: 1, name: 'A113 Transitional Housing', city: 'Santa Monica', state: 'CA' },
  { id: 2, name: 'Warm Beds Housing Support', city: 'Juneau', state: 'AK' },
].map((location) => ({
  photo: '/assets/logo.svg',
  availableUnits: 1,
  wifi: true,
  laundry: false,
  ...location,
}));

function jsonResponse(body: unknown): Response {
  const response = new Response();
  spyOn(response, 'json').and.resolveTo(body);
  return response;
}

describe('App', () => {
  beforeEach(async () => {
    const url = 'http://localhost:54857/locations';
    const fetch = spyOn(window, 'fetch');
    fetch.withArgs(url).and.resolveTo(jsonResponse(locations));
    for (const location of locations) {
      fetch.withArgs(`${url}/${location.id}`).and.resolveTo(jsonResponse(location));
    }

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the Homes logo', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand-logo')?.getAttribute('alt')).toBe('Homes');
  });

  it('should render a card for each sample home', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('.listing-heading');
    expect(Array.from(cards, (card) => card.textContent?.trim())).toEqual([
      'Acme Fresh Start Housing',
      'A113 Transitional Housing',
      'Warm Beds Housing Support',
    ]);
    expect(compiled.querySelector('.listing a')?.getAttribute('href')).toBe('/details/0');
  });

  it('should update the details when the route changes to another home', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const compiled = fixture.nativeElement as HTMLElement;

    await router.navigateByUrl('/details/0');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(compiled.querySelector('.listing-location')?.textContent?.trim()).toBe('Chicago, IL');

    await router.navigateByUrl('/details/1');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(compiled.querySelector('.listing-location')?.textContent?.trim()).toBe('Santa Monica, CA');
  });

  it('should filter by city when Search is clicked and restore the list for an empty query', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input')!;
    const search = compiled.querySelector('button')!;

    input.value = '  cHic  ';
    search.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.listing')).toHaveSize(1);
    expect(compiled.querySelector('.listing-location')?.textContent?.trim()).toBe('Chicago, IL');

    input.value = 'Santa Monica';
    search.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.listing')).toHaveSize(1);
    expect(compiled.querySelector('.listing-location')?.textContent?.trim()).toBe('Santa Monica, CA');

    input.value = '';
    search.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.listing')).toHaveSize(3);
  });
});
