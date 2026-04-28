import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { TEMPLATE_RECIPE_KINDS, UI_LIST_GROUPS } from '../../data/recipe-template';
import type { Recipe } from '../../models/recipe.model';
import { RecipeStorageService } from '../../services/recipe-storage.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'am-recipe-edit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './recipe-edit.component.html',
  styleUrl: './recipe-edit.component.scss',
})
export class RecipeEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly storage = inject(RecipeStorageService);
  private readonly toast = inject(ToastService);

  readonly kinds: string[] = [...TEMPLATE_RECIPE_KINDS];
  readonly groups: string[] = [...UI_LIST_GROUPS];

  readonly isNew = this.route.snapshot.data['mode'] === 'new';

  title = '';
  recipeKind: string = TEMPLATE_RECIPE_KINDS[0];
  category = 'Other';
  tagsStr = '';
  yieldText = '';
  tips = '';
  imageUrl = '';
  imageAsset = '';
  cookTime = 10;
  rating = 4.8;
  servings = '';
  ingredientsStr = '';
  stepsStr = '';

  private existingId: string | null = null;

  constructor() {
    if (this.isNew) {
      return;
    }
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      void this.router.navigate(['/home']);
      return;
    }
    const r = this.storage.getById(id);
    if (!r) {
      void this.router.navigate(['/home']);
      return;
    }
    this.existingId = r.id;
    this.title = r.title;
    this.recipeKind =
      r.recipeKind && this.kinds.includes(String(r.recipeKind))
        ? String(r.recipeKind)
        : this.kinds[0];
    this.category = this.groups.includes(r.category) ? r.category : 'Other';
    this.tagsStr = r.tags.join(', ');
    this.yieldText = r.yieldText ?? '';
    this.tips = r.tips ?? '';
    this.imageUrl = r.imageUrl ?? '';
    this.imageAsset = r.imageAsset ?? '';
    this.cookTime = r.cookTimeMinutes;
    this.rating = r.rating;
    this.servings = r.servings ?? '';
    this.ingredientsStr = r.ingredients.join('\n');
    this.stepsStr = r.steps.join('\n');
  }

  save(): void {
    const ingredients = this.ingredientsStr
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const steps = this.stepsStr
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const tags = this.tagsStr
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const clampRating = (): number => {
      const x = Number(this.rating);
      if (Number.isNaN(x)) {
        return 4.8;
      }
      return Math.min(5, Math.max(0, Math.round(x * 10) / 10));
    };

    const base: Omit<Recipe, 'id' | 'updatedAt'> = {
      title: this.title.trim(),
      ingredients,
      steps,
      recipeKind: this.recipeKind,
      category: this.category,
      tags,
      yieldText: this.yieldText.trim() || null,
      tips: this.tips.trim() || null,
      imageUrl: this.imageUrl.trim() || null,
      imageAsset: this.imageAsset.trim() || null,
      cookTimeMinutes: Number(this.cookTime) || 10,
      servings: this.servings.trim() || null,
      rating: clampRating(),
      reviewCount: 0,
    };

    if (this.isNew) {
      const created = this.storage.createRecipe(base);
      this.storage.upsert(created);
      this.toastBackup();
      void this.router.navigate(['/recipe', created.id]);
      return;
    }

    const prev = this.storage.getById(this.existingId!);
    const updated: Recipe = {
      ...base,
      id: this.existingId!,
      updatedAt: new Date().toISOString(),
      rating: clampRating(),
      reviewCount: prev?.reviewCount ?? 0,
    };
    this.storage.upsert(updated);
    this.toastBackup();
    void this.router.navigate(['/recipe', updated.id]);
  }

  cancel(): void {
    void this.router.navigate(['/home']);
  }

  private toastBackup(): void {
    this.toast.show(this.storage.backupToastText(), 8000);
  }
}
