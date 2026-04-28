import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'aduge-mane-theme-id';

export interface ThemePreset {
  id: string;
  label: string;
  /** Android / PWA status bar tint */
  metaThemeColor: string;
  /** Core palette only — shadows/borders derive from primary in styles.scss via color-mix */
  css: Record<string, string>;
}

/** Presets set primary, surfaces, accent. Shadows & gradients follow via CSS variables. */
export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: 'coral',
    label: 'Coral',
    metaThemeColor: '#e85d35',
    css: {
      '--am-primary': '#e85d35',
      '--am-primary-dark': '#c94a28',
      '--am-accent': '#ffb84d',
      '--am-bg': '#fff7f2',
      '--am-bg-warm': '#fff0e8',
      '--am-chip': '#fff0e8',
    },
  },
  {
    id: 'forest',
    label: 'Forest',
    metaThemeColor: '#16a34a',
    css: {
      '--am-primary': '#16a34a',
      '--am-primary-dark': '#15803d',
      '--am-accent': '#86efac',
      '--am-bg': '#f0fdf4',
      '--am-bg-warm': '#dcfce7',
      '--am-chip': '#dcfce7',
    },
  },
  {
    id: 'ocean',
    label: 'Ocean',
    metaThemeColor: '#2563eb',
    css: {
      '--am-primary': '#2563eb',
      '--am-primary-dark': '#1d4ed8',
      '--am-accent': '#93c5fd',
      '--am-bg': '#eff6ff',
      '--am-bg-warm': '#dbeafe',
      '--am-chip': '#dbeafe',
    },
  },
  {
    id: 'plum',
    label: 'Plum',
    metaThemeColor: '#9333ea',
    css: {
      '--am-primary': '#9333ea',
      '--am-primary-dark': '#7e22ce',
      '--am-accent': '#d8b4fe',
      '--am-bg': '#faf5ff',
      '--am-bg-warm': '#f3e8ff',
      '--am-chip': '#f3e8ff',
    },
  },
  {
    id: 'teal',
    label: 'Teal',
    metaThemeColor: '#0d9488',
    css: {
      '--am-primary': '#0d9488',
      '--am-primary-dark': '#0f766e',
      '--am-accent': '#5eead4',
      '--am-bg': '#f0fdfa',
      '--am-bg-warm': '#ccfbf1',
      '--am-chip': '#ccfbf1',
    },
  },
  {
    id: 'slate',
    label: 'Slate',
    metaThemeColor: '#475569',
    css: {
      '--am-primary': '#475569',
      '--am-primary-dark': '#334155',
      '--am-accent': '#94a3b8',
      '--am-bg': '#f8fafc',
      '--am-bg-warm': '#f1f5f9',
      '--am-chip': '#e2e8f0',
    },
  },
];

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly activeId = signal<string>(this.readId());

  readonly themeId = this.activeId.asReadonly();

  /** Apply before first paint when possible — call from APP_INITIALIZER */
  initFromStorage(): void {
    this.applyTheme(this.readId());
  }

  private readId(): string {
    const raw = localStorage.getItem(STORAGE_KEY)?.trim();
    if (raw && THEME_PRESETS.some((p) => p.id === raw)) {
      return raw;
    }
    return 'coral';
  }

  applyTheme(id: string): void {
    const preset = THEME_PRESETS.find((p) => p.id === id) ?? THEME_PRESETS[0];
    const root = document.documentElement;
    for (const [prop, value] of Object.entries(preset.css)) {
      root.style.setProperty(prop, value);
    }
    localStorage.setItem(STORAGE_KEY, preset.id);
    this.activeId.set(preset.id);
    this.setMetaThemeColor(preset.metaThemeColor);
  }

  private setMetaThemeColor(hex: string): void {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', hex);
  }

  isActive(id: string): boolean {
    return this.activeId() === id;
  }
}
