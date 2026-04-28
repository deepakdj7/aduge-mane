import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { ChefProfileService } from '../../services/chef-profile.service';
import { OnboardingService, RecipeStorageService } from '../../services/recipe-storage.service';
import { THEME_PRESETS, ThemeService } from '../../services/theme.service';

@Component({
  selector: 'am-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent {
  readonly chef = inject(ChefProfileService);
  readonly storage = inject(RecipeStorageService);
  readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly onboarding = inject(OnboardingService);

  /** Preset options for the theme picker */
  readonly themePresets = THEME_PRESETS;

  nameDraft = '';

  readonly saving = signal(false);
  readonly themeSaved = signal(false);

  constructor() {
    if (!this.onboarding.isComplete()) {
      void this.router.navigateByUrl('/welcome');
    }
    this.nameDraft = this.chef.displayName();
  }

  saveName(): void {
    this.chef.setDisplayName(this.nameDraft);
    this.saving.set(true);
    window.setTimeout(() => this.saving.set(false), 800);
  }

  selectTheme(id: string): void {
    this.theme.applyTheme(id);
    this.themeSaved.set(true);
    window.setTimeout(() => this.themeSaved.set(false), 1200);
  }
}
