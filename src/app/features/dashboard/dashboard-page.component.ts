import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SceneViewportComponent } from '../viewport/scene-viewport.component';

@Component({
  selector: 'af-dashboard-page',
  imports: [SceneViewportComponent, TranslocoPipe],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
})
export class DashboardPageComponent {}
