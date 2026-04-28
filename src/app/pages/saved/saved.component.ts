import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { groupLabel, type Recipe } from '../../models/recipe.model';
import { ChefProfileService } from '../../services/chef-profile.service';
import { FavoritesService } from '../../services/favorites.service';
import { RecipeImageService } from '../../services/recipe-image.service';
import { OnboardingService, RecipeStorageService } from '../../services/recipe-storage.service';

@Component({
  selector: 'am-saved',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './saved.component.html',
  styleUrl: './saved.component.scss',
})
export class SavedComponent {
  readonly storage = inject(RecipeStorageService);
  private readonly favorites = inject(FavoritesService);
  private readonly images = inject(RecipeImageService);
  private readonly router = inject(Router);
  private readonly onboarding = inject(OnboardingService);
  readonly chef = inject(ChefProfileService);

  constructor() {
    if (!this.onboarding.isComplete()) {
      void this.router.navigateByUrl('/welcome');
    }
  }

  readonly savedRecipes = computed(() => {
    const ids = this.favorites.favoriteIds();
    return this.storage
      .recipes()
      .filter((r) => ids.has(r.id))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  });

  readonly featuredSaved = computed(() => {
    const s = this.savedRecipes();
    return s.slice(0, Math.min(3, s.length));
  });

  readonly sections = computed(() => {
    const map = new Map<string, Recipe[]>();
    for (const r of this.savedRecipes()) {
      const k = groupLabel(r);
      if (!map.has(k)) {
        map.set(k, []);
      }
      map.get(k)!.push(r);
    }
    return [...map.entries()];
  });

  img(recipe: Recipe): string {
    return this.images.displayUrl(recipe);
  }

  openRecipe(id: string): void {
    void this.router.navigate(['/recipe', id]);
  }
}
