import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  text: string;
  durationMs: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly message = signal<ToastMessage | null>(null);

  show(text: string, durationMs = 7000): void {
    this.message.set({ text, durationMs });
    window.setTimeout(() => this.message.set(null), durationMs);
  }

  dismiss(): void {
    this.message.set(null);
  }
}
