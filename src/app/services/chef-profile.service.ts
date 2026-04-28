import { Injectable, signal } from '@angular/core';

const KEY = 'aduge-mane-chef-name';

@Injectable({ providedIn: 'root' })
export class ChefProfileService {
  private readonly nameSig = signal(this.read());

  readonly displayName = this.nameSig.asReadonly();

  private read(): string {
    const s = localStorage.getItem(KEY)?.trim();
    return s && s.length > 0 ? s : 'Anne';
  }

  setDisplayName(value: string): void {
    const next = value.trim() || 'Anne';
    localStorage.setItem(KEY, next);
    this.nameSig.set(next);
  }

  /** Two letters: first + last word initial, or first two letters of a single word/name. */
  initials(): string {
    return initialsFromDisplayName(this.displayName());
  }
}

export function initialsFromDisplayName(name: string): string {
  const t = name.trim();
  if (!t) {
    return '??';
  }
  const parts = t.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const first = parts[0][0] ?? '';
    const last = parts[parts.length - 1][0] ?? '';
    return `${first}${last}`.toUpperCase().slice(0, 2);
  }
  const word = parts[0]!;
  if (word.length >= 2) {
    return word.slice(0, 2).toUpperCase();
  }
  const c = word[0]!.toUpperCase();
  return `${c}${c}`;
}
