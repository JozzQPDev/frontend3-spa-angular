import { Component, HostListener, input, output } from '@angular/core';
import { LucideLoaderCircle, LucideDynamicIcon, LucideX } from '@lucide/angular';

@Component({
  selector: 'app-modal',
  imports: [LucideDynamicIcon],
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-ink/40 backdrop-blur-sm" (click)="close.emit()"></div>

        <section
          role="dialog"
          aria-modal="true"
          class="relative z-10 flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl animate-modal-in"
        >
          <header class="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
            <div>
              <h2 class="text-xl font-semibold">{{ title() }}</h2>
              @if (subtitle()) {
                <p class="mt-1 text-sm text-muted">{{ subtitle() }}</p>
              }
            </div>
            <button type="button" class="btn-icon" aria-label="Cerrar" (click)="close.emit()">
              <svg [lucideIcon]="CloseIcon" [size]="18"></svg>
            </button>
          </header>

          <div class="overflow-y-auto px-6 py-5">
            <ng-content  />
          </div>

          <footer class="flex items-center justify-end gap-3 border-t border-line bg-canvas/60 px-6 py-4">
            <button type="button" class="btn-secondary" (click)="close.emit()">Cancelar</button>
            @if (danger()) {
              <button type="button" class="btn-danger" [disabled]="busy()" (click)="save.emit()">
                {{ saveLabel() }}
              </button>
            } @else {
              <button type="button" class="btn-primary" [disabled]="busy()" (click)="save.emit()">
                @if (busy()) {
                  <svg [lucideIcon]="SpinnerIcon" [size]="16" class="animate-spin-slow"></svg>
                }
                {{ saveLabel() }}
              </button>
            }
          </footer>
        </section>
      </div>
    }
  `
})
export class ModalComponent {
  readonly open = input(false);
  readonly title = input('');
  readonly subtitle = input('');
  readonly saveLabel = input('Guardar cambios');
  readonly busy = input(false);
  readonly danger = input(false);

  readonly close = output<void>();
  readonly save = output<void>();

  readonly CloseIcon = LucideX;
  readonly SpinnerIcon = LucideLoaderCircle;

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) {
      this.close.emit();
    }
  }
}
