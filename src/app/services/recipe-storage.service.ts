import { Injectable, computed, inject, signal } from '@angular/core';

import { buildSeedRecipes } from '../data/seed-recipes';
import type { Recipe } from '../models/recipe.model';
import { groupLabel, parseRecipeFromJson, recipeToJson } from '../models/recipe.model';
import { FileHandleIdbService } from './file-handle-idb.service';

const LEGACY_STORAGE_KEY = 'aduge-mane-recipes-v1';
const MERGED_FLAG = 'aduge-mane-merged-doc-v1';
export const ONBOARDING_KEY = 'aduge-mane-onboarding-done';

const jsonTypes: FilePickerAcceptType = {
  description: 'JSON',
  accept: { 'application/json': ['.json'] },
};

function newId(): string {
  return crypto.randomUUID();
}

function parseRecipesFromText(text: string): Recipe[] {
  const t = text.trim();
  if (!t) {
    return [];
  }
  const data: unknown = JSON.parse(t);
  if (!Array.isArray(data)) {
    throw new Error('The file must contain a JSON array of recipe objects.');
  }
  return data.map((x) => parseRecipeFromJson(x as Record<string, unknown>));
}

function isFileSystemAccessSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.showOpenFilePicker === 'function' &&
    typeof window.showSaveFilePicker === 'function'
  );
}

@Injectable({
  providedIn: 'root',
})
export class RecipeStorageService {
  private readonly fileHandleIdb = inject(FileHandleIdbService);

  private activeFileHandle: FileSystemFileHandle | null = null;

  /** `loading` | `pick_file` (need user to choose or re-authorize) | `ready` */
  readonly bootstrapState = signal<'loading' | 'pick_file' | 'ready'>('loading');

  /**
   * `file` — read/write a user-chosen JSON file (File System Access API).
   * `legacy` — localStorage only (browsers without file pickers, or user opt-in).
   */
  readonly storageMode = signal<'file' | 'legacy'>('legacy');

  /** Display name of the active file, when in `file` mode. */
  readonly activeFileName = signal<string | null>(null);

  /**
   * When a handle is stored but `readwrite` was not granted (e.g. new session), we need a user gesture to call `requestPermission`.
   */
  readonly pendingPermissionHandle = signal<FileSystemFileHandle | null>(null);

  readonly recipes = signal<Recipe[]>([]);

  readonly grouped = computed(() => {
    const map = new Map<string, Recipe[]>();
    const list = [...this.recipes()].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
    for (const r of list) {
      const key = groupLabel(r) || 'Other';
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(r);
    }
    return map;
  });

  /**
   * Where the recipes JSON effectively lives (filename or localStorage key).
   * Web apps cannot read the full OS path for user-picked files—only the file name.
   */
  readonly recipesJsonLocationInfo = computed(() => {
    const name = this.activeFileName();
    if (this.storageMode() === 'file' && name) {
      return {
        primary: name,
        secondary:
          'Browsers don’t expose the full folder path. Your JSON file is wherever you saved or opened it on this device (Finder, File Explorer, Files…).',
      };
    }

    if (this.bootstrapState() === 'pick_file' && !name) {
      return {
        primary: 'Not connected yet',
        secondary:
          'Finish Storage setup: choose or create a .json file on disk, or opt into browser storage—then this section will show the exact name or key.',
      };
    }

    return {
      primary: LEGACY_STORAGE_KEY,
      secondary:
        'Recipes JSON is stored in this browser’s localStorage under this key (not a separate file path). Inspect: DevTools → Application → Local Storage for this site.',
    };
  });

  async bootstrap(): Promise<void> {
    this.bootstrapState.set('loading');
    this.pendingPermissionHandle.set(null);

    if (!isFileSystemAccessSupported()) {
      this.storageMode.set('legacy');
      this.loadFromLegacyAndSeeds();
      this.activeFileName.set(null);
      this.bootstrapState.set('ready');
      return;
    }

    const handle = await this.fileHandleIdb.getHandle();
    if (!handle) {
      this.bootstrapState.set('pick_file');
      return;
    }

    const q = await handle.queryPermission({ mode: 'readwrite' });
    if (q !== 'granted') {
      this.pendingPermissionHandle.set(handle);
      this.activeFileName.set(handle.name);
      this.bootstrapState.set('pick_file');
      return;
    }

    try {
      await this.loadFromFileHandle(handle, { storeHandle: false, ensureSeeds: false });
    } catch {
      await this.fileHandleIdb.clearHandle();
      this.activeFileHandle = null;
      this.activeFileName.set(null);
      this.pendingPermissionHandle.set(null);
      this.bootstrapState.set('pick_file');
    }
  }

  async requestPermissionForPendingFile(): Promise<void> {
    const h = this.pendingPermissionHandle();
    if (!h) {
      return;
    }
    const r = await h.requestPermission({ mode: 'readwrite' });
    if (r !== 'granted') {
      return;
    }
    this.pendingPermissionHandle.set(null);
    try {
      await this.loadFromFileHandle(h, { storeHandle: true, ensureSeeds: false });
    } catch (e) {
      console.error(e);
    }
  }

  async pickExistingFile(): Promise<void> {
    try {
      const handles = await window.showOpenFilePicker({
        types: [jsonTypes],
        excludeAcceptAllOption: false,
        multiple: false,
      });
      const handle = handles[0];
      await this.loadFromFileHandle(handle, { storeHandle: true, ensureSeeds: false });
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        return;
      }
      console.error(e);
      alert('Could not open the file. Try another JSON file or create a new one.');
    }
  }

  async createNewRecipesFile(): Promise<void> {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: 'recipes.json',
        types: [jsonTypes],
      });
      await this.writeSeedsToFile(handle);
      await this.loadFromFileHandle(handle, { storeHandle: true, ensureSeeds: true });
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        return;
      }
      console.error(e);
      alert('Could not create the file.');
    }
  }

  /** Drop file binding and choose again (clears IndexedDB handle). */
  async forgetStoredFile(): Promise<void> {
    await this.fileHandleIdb.clearHandle();
    this.activeFileHandle = null;
    this.activeFileName.set(null);
    this.pendingPermissionHandle.set(null);
    this.recipes.set([]);
    this.bootstrapState.set('pick_file');
  }

  /** Desktop browsers only: opt into localStorage instead of a real file (not recommended). */
  useLegacyBrowserStorage(): void {
    this.storageMode.set('legacy');
    this.activeFileHandle = null;
    this.activeFileName.set(null);
    this.pendingPermissionHandle.set(null);
    void this.fileHandleIdb.clearHandle();
    this.loadFromLegacyAndSeeds();
    this.bootstrapState.set('ready');
  }

  async grantAccessAndLoad(): Promise<void> {
    await this.requestPermissionForPendingFile();
  }

  getById(id: string): Recipe | undefined {
    return this.recipes().find((r) => r.id === id);
  }

  saveAll(recipes: Recipe[]): void {
    this.recipes.set(recipes);
    void this.persistRecipes(recipes);
  }

  upsert(recipe: Recipe): void {
    const next = this.recipes().filter((r) => r.id !== recipe.id);
    next.push(recipe);
    this.recipes.set(next);
    void this.persistRecipes(next);
  }

  delete(id: string): void {
    const next = this.recipes().filter((r) => r.id !== id);
    this.recipes.set(next);
    void this.persistRecipes(next);
  }

  createRecipe(partial: Omit<Recipe, 'id' | 'updatedAt'>): Recipe {
    return {
      ...partial,
      id: newId(),
      updatedAt: new Date().toISOString(),
    };
  }

  backupInstructions(): string {
    const name = this.activeFileName();
    if (this.storageMode() === 'file' && name) {
      return `Your recipes are saved in “${name}” on this device. Copy that file to Google Drive (or anywhere) to back up.`;
    }
    return `Recipes are stored in this browser (localStorage key "${LEGACY_STORAGE_KEY}"). Export from DevTools → Application if needed, or use a desktop browser that supports choosing a recipes file on disk.`;
  }

  backupToastText(): string {
    const name = this.activeFileName();
    if (this.storageMode() === 'file' && name) {
      return `Saved to “${name}”. Copy that file to Google Drive periodically to back up your recipes.`;
    }
    return `Saved to browser storage. Back up localStorage key “${LEGACY_STORAGE_KEY}” (DevTools → Application), or switch to Chrome/Edge and choose a recipes.json file on disk for easier backup.`;
  }

  private async loadFromFileHandle(
    handle: FileSystemFileHandle,
    opts: { storeHandle: boolean; ensureSeeds: boolean },
  ): Promise<void> {
    let perm = await handle.queryPermission({ mode: 'readwrite' });
    if (perm !== 'granted') {
      perm = await handle.requestPermission({ mode: 'readwrite' });
    }
    if (perm !== 'granted') {
      return;
    }

    this.storageMode.set('file');
    this.activeFileHandle = handle;
    if (opts.storeHandle) {
      await this.fileHandleIdb.saveHandle(handle);
    }
    this.activeFileName.set(handle.name);

    let list: Recipe[];
    try {
      const file = await handle.getFile();
      list = parseRecipesFromText(await file.text());
    } catch (e) {
      alert(
        'Could not read recipes from this file. Use a JSON array export from Aduge Mane, or start with an empty/new file.',
      );
      throw e;
    }

    list = this.maybeMigrateLegacyIntoEmptyFile(list);
    list = this.applySeedMerge(list);

    this.recipes.set(list);
    await this.persistRecipes(list);
    this.bootstrapState.set('ready');
  }

  private maybeMigrateLegacyIntoEmptyFile(list: Recipe[]): Recipe[] {
    if (list.length > 0) {
      return list;
    }
    try {
      const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) {
        return list;
      }
      const arr = JSON.parse(raw) as Record<string, unknown>[];
      const migrated = arr.map((x) => parseRecipeFromJson(x));
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      return migrated;
    } catch {
      return list;
    }
  }

  private applySeedMerge(list: Recipe[], opts: { force: boolean } = { force: false }): Recipe[] {
    const next = [...list];
    if (opts.force || localStorage.getItem(MERGED_FLAG) !== 'true') {
      const ids = new Set(next.map((r) => r.id));
      for (const s of buildSeedRecipes()) {
        if (!ids.has(s.id)) {
          next.push(s);
        }
      }
      localStorage.setItem(MERGED_FLAG, 'true');
    }
    return next;
  }

  private loadFromLegacyAndSeeds(): void {
    let list: Recipe[] = [];
    try {
      const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw) as Record<string, unknown>[];
        list = arr.map((x) => parseRecipeFromJson(x));
      }
    } catch {
      list = [];
    }

    list = this.applySeedMerge(list);
    this.recipes.set(list);
    void this.persistRecipes(list);
  }

  private async persistRecipes(recipes: Recipe[]): Promise<void> {
    const json = JSON.stringify(recipes.map((r) => recipeToJson(r)));
    if (this.storageMode() === 'file' && this.activeFileHandle) {
      try {
        const w = await this.activeFileHandle.createWritable();
        await w.write(json);
        await w.close();
      } catch (e) {
        console.error(e);
        alert(
          'Could not write to your recipes file. Check permissions or choose the file again from Storage setup.',
        );
      }
      return;
    }
    localStorage.setItem(LEGACY_STORAGE_KEY, json);
  }

  private async writeSeedsToFile(handle: FileSystemFileHandle): Promise<void> {
    const seedJson = JSON.stringify(buildSeedRecipes().map((r) => recipeToJson(r)));
    const w = await handle.createWritable();
    await w.write(seedJson);
    await w.close();
  }
}

@Injectable({ providedIn: 'root' })
export class OnboardingService {
  isComplete(): boolean {
    return localStorage.getItem(ONBOARDING_KEY) === 'true';
  }

  complete(): void {
    localStorage.setItem(ONBOARDING_KEY, 'true');
  }
}
