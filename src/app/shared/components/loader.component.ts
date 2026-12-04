import { Component, input, output } from '@angular/core';
import { LucideCircleAlert, LucideLoaderCircle, LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'app-loader',
  imports: [LucideDynamicIcon],
  template: `
    <div class="surface-card w-full max-w-sm px-8 py-10 text-center">
      @if (error()) {
        <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <svg [lucideIcon]="AlertIcon" [size]="26"></svg>
        </div>
        <h2 class="text-lg font-semibold">No pudimos conectar</h2>
        <p class="mt-2 text-sm leading-6 text-muted">
          El servidor puede estar iniciando. Intenta nuevamente en unos segundos.
        </p>
        <div class="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" class="btn-primary" (click)="retry.emit()">Reintentar</button>
          <button type="button" class="btn-secondary" (click)="continueAnyway.emit()">Continuar</button>
        </div>
      } @else {
        <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage text-forest">
          <svg [lucideIcon]="LoaderIcon" [size]="26" class="animate-spin-slow"></svg>
        </div>
        <h2 class="text-lg font-semibold">{{ message() }}</h2>
        <p class="mt-2 text-sm leading-6 text-muted">Estamos preparando tu espacio de atención.</p>
        <div class="mx-auto mt-6 h-1 w-40 overflow-hidden rounded-full bg-sage">
          <div class="h-full w-1/2 animate-pulse rounded-full bg-bronze"></div>
        </div>
      }
    </div>
  `,
  styleUrl: './loader.component.css',
  host: {
    '[class.fullscreen]': 'fullScreen()'
  }
})
export class LoaderComponent {
  readonly message = input('Cargando información...');
  readonly fullScreen = input(false);
  readonly error = input(false);

  readonly retry = output<void>();
  readonly continueAnyway = output<void>();

  readonly LoaderIcon = LucideLoaderCircle;
  readonly AlertIcon = LucideCircleAlert;
}
