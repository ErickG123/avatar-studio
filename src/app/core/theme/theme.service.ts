import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import type { ColorTheme } from './color-theme.model';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  readonly activeTheme = signal<ColorTheme>('dark');

  constructor() {
    let initialTheme: ColorTheme = 'dark';
    try {
      const storedTheme = this.document.defaultView?.localStorage.getItem('avatarforge-theme');
      if (storedTheme === 'light' || storedTheme === 'dark') initialTheme = storedTheme;
    } catch {
      // Storage can be disabled by browser privacy settings; use the dark default.
    }
    this.setTheme(initialTheme, false);
  }

  toggleTheme(): void {
    this.setTheme(this.activeTheme() === 'dark' ? 'light' : 'dark');
  }

  private setTheme(theme: ColorTheme, persist = true): void {
    this.activeTheme.set(theme);
    this.document.documentElement.dataset['theme'] = theme;
    if (!persist) return;
    try {
      this.document.defaultView?.localStorage.setItem('avatarforge-theme', theme);
    } catch {
      // Theme selection remains active for this session when storage is unavailable.
    }
  }
}
