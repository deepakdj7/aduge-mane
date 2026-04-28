import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';

import { RecipeStorageService } from '../../services/recipe-storage.service';

@Component({
  selector: 'am-storage-setup',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './storage-setup.component.html',
  styleUrl: './storage-setup.component.scss',
})
export class StorageSetupComponent {
  readonly storage = inject(RecipeStorageService);

  supportsFilePickers(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.showOpenFilePicker === 'function' &&
      typeof window.showSaveFilePicker === 'function'
    );
  }

  async grantAccess(): Promise<void> {
    await this.storage.grantAccessAndLoad();
  }

  async openExisting(): Promise<void> {
    await this.storage.pickExistingFile();
  }

  async createNew(): Promise<void> {
    await this.storage.createNewRecipesFile();
  }

  chooseBrowserOnly(): void {
    this.storage.useLegacyBrowserStorage();
  }

  async chooseDifferentFile(): Promise<void> {
    await this.storage.forgetStoredFile();
  }
}
