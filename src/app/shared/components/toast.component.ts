import { Component, inject } from '@angular/core';
import {
  LucideCircleAlert,
  LucideCircleCheck,
  LucideInfo,
  LucideDynamicIcon,
  LucideX,
  LucideIconInput
} from '@lucide/angular';
import { ToastService, ToastType } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  imports: [LucideDynamicIcon],
  template: `
    <div class="pointer-events-none fixed bottom-6 right-6 z-[80] flex w-[min(24rem,calc(100vw-3rem))] flex-col gap-3">
      @for (toast of toastService.messages(); track toast.id) {
        <div
          class="pointer-events-auto flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-lg animate-toast-in"
          [style.border-left]="'4px solid ' + accent(toast.type)"
        >
          <span class="mt-0.5" [style.color]="accent(toast.type)">
            <svg [lucideIcon]="iconFor(toast.type)" [size]="18"></svg>
          </span>
          <p class="flex-1 text-sm leading-6 text-ink">{{ toast.message }}</p>
          <button type="button" class="text-muted transition hover:text-forest" (click)="toastService.dismiss(toast.id)">
            <svg [lucideIcon]="CloseIcon" [size]="16"></svg>
          </button>
        </div>
      }
    </div>
  `
})
export class ToastComponent {
  readonly toastService = inject(ToastService);

  readonly CloseIcon = LucideX;

  private readonly icons: Record<ToastType, LucideIconInput> = {
    success: LucideCircleCheck,
    error: LucideCircleAlert,
    info: LucideInfo
  };

  private readonly accents: Record<ToastType, string> = {
    success: '#233D3B',
    error: '#DC2626',
    info: '#B08D57'
  };

  iconFor(type: ToastType): LucideIconInput {
    return this.icons[type];
  }

  accent(type: ToastType): string {
    return this.accents[type];
  }
}
