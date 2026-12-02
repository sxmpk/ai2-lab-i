import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { catchError, from, map, of, startWith, switchMap } from 'rxjs';
import { Housing } from '../housing';

@Component({
  selector: 'app-details',
  templateUrl: './details.html',
  styleUrl: './details.css',
})
export class Details {
  private readonly route = inject(ActivatedRoute);
  private readonly housingService = inject(Housing);
  private readonly loading = { status: 'loading' } as const;
  protected readonly details = toSignal(
    this.route.paramMap.pipe(
      switchMap((params) =>
        from(this.housingService.getHousingLocationById(Number(params.get('id')))).pipe(
          map((location) => ({ status: 'loaded' as const, location })),
          catchError(() => of({ status: 'error' } as const)),
          startWith(this.loading),
        ),
      ),
    ),
    { initialValue: this.loading },
  );
}
