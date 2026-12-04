import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  type: ToastType;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private counter = 0;

  readonly messages = signal<ToastMessage[]>([]);

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  info(message: string): void {
    this.show(message, 'info');
  }

  show(message: string, type: ToastType = 'success'): void {
    const id = ++this.counter;
    this.messages.update((current) => [...current, { id, type, message }].slice(-3));

    setTimeout(() => this.dismiss(id), 4200);
  }

  dismiss(id: number): void {
    this.messages.update((current) => current.filter((toast) => toast.id !== id));
  }
}
