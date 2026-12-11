import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'af-unavailable-page',
  imports: [TranslocoPipe],
  templateUrl: './unavailable-page.component.html',
  styleUrl: './unavailable-page.component.scss',
})
export class UnavailablePageComponent {
  private readonly route = inject(ActivatedRoute);
  readonly titleKey = this.readRouteString('title');
  readonly descriptionKey = this.readRouteString('description');
  readonly phase = this.readRouteString('phase');

  private readRouteString(key: string): string {
    const value = this.route.snapshot.data[key];
    return typeof value === 'string' ? value : 'pages.unavailable.fallback';
  }
}
