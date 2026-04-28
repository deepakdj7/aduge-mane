import { Injectable, signal } from '@angular/core';

const KEY = 'aduge-mane-favorites-v1';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly ids = signal<Set<string>>(new Set());

  readonly favoriteIds = this.ids.asReadonly();

  constructor() {
    this.ids.set(this.load());
  }

  private load(): Set<string> {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        return new Set();
      }
      const arr = JSON.parse(raw) as string[];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  private persist(next: Set<string>): void {
    localStorage.setItem(KEY, JSON.stringify([...next]));
    this.ids.set(next);
  }

  isFavorite(id: string): boolean {
    return this.ids().has(id);
  }

  toggle(id: string): void {
    const next = new Set(this.ids());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.persist(next);
  }

  setFavorite(id: string, value: boolean): void {
    const next = new Set(this.ids());
    if (value) {
      next.add(id);
    } else {
      next.delete(id);
    }
    this.persist(next);
  }
}
