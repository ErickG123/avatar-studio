import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import type { AppLocale } from '../i18n/locale.model';

@Injectable({ providedIn: 'root' })
export class LocaleService {
  private readonly document = inject(DOCUMENT);
  private readonly transloco = inject(TranslocoService);
  readonly activeLocale = signal<AppLocale>('pt-BR');

  constructor() {
    this.document.documentElement.lang = 'pt-BR';
  }

  setLocale(locale: AppLocale): void {
    this.activeLocale.set(locale);
    this.document.documentElement.lang = locale;
    this.transloco.setActiveLang(locale);
  }
}
