import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Subscription, take, timeout } from 'rxjs';
import { apiUrl } from './api-url';

@Injectable({ providedIn: 'root' })
export class BootstrapService {
  private readonly http = inject(HttpClient);
  private request?: Subscription;

  readonly ready = signal(false);
  readonly error = signal(false);

  constructor() {
    this.connect();
  }

  retry(): void {
    this.error.set(false);
    this.ready.set(false);
    this.connect();
  }

  continueAnyway(): void {
    this.error.set(false);
    this.ready.set(true);
  }

  private connect(): void {
    this.request?.unsubscribe();

    this.request = this.http
      .get(apiUrl('categorias'))
      .pipe(take(1), timeout(60000))
      .subscribe({
        next: () => {
          this.error.set(false);
          this.ready.set(true);
        },
        error: () => {
          this.error.set(true);
          this.ready.set(true);
        }
      });
  }
}
