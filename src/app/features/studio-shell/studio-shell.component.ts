import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { LocaleService } from '../../core/i18n/locale.service';
import { ThemeService } from '../../core/theme/theme.service';

@Component({
  selector: 'af-studio-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, TranslocoPipe],
  templateUrl: './studio-shell.component.html',
  styleUrl: './studio-shell.component.scss',
  host: { '(window:keydown)': 'handleShortcut($event)' },
})
export class StudioShellComponent {
  readonly localeService = inject(LocaleService);
  readonly themeService = inject(ThemeService);
  readonly sidebarCollapsed = signal(false);
  readonly timelineVisible = signal(false);

  toggleSidebar(): void {
    this.sidebarCollapsed.update((collapsed) => !collapsed);
  }

  toggleTimeline(): void {
    this.timelineVisible.update((visible) => !visible);
  }

  onLocaleChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    if (target.value === 'pt-BR' || target.value === 'en') {
      this.localeService.setLocale(target.value);
    }
  }

  handleShortcut(event: KeyboardEvent): void {
    if (!event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === '\\') {
      event.preventDefault();
      this.toggleSidebar();
    } else if (event.shiftKey && event.key.toLowerCase() === 't') {
      event.preventDefault();
      this.toggleTimeline();
    }
  }
}
