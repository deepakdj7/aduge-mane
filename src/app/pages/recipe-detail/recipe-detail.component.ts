import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import type { Recipe } from '../../models/recipe.model';
import { FavoritesService } from '../../services/favorites.service';
import { RecipeImageService } from '../../services/recipe-image.service';
import { RecipeStorageService } from '../../services/recipe-storage.service';

@Component({
  selector: 'am-recipe-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './recipe-detail.component.html',
  styleUrl: './recipe-detail.component.scss',
})
export class RecipeDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly storage = inject(RecipeStorageService);
  private readonly images = inject(RecipeImageService);
  private readonly favorites = inject(FavoritesService);

  recipe: Recipe | undefined;
  fav = false;

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id || id === 'new') {
      void this.router.navigate(['/home']);
      return;
    }
    this.recipe = this.storage.getById(id);
    if (!this.recipe) {
      void this.router.navigate(['/home']);
      return;
    }
    this.fav = this.favorites.isFavorite(id);
  }

  img(): string {
    return this.recipe ? this.images.displayUrl(this.recipe) : '';
  }

  toggleFav(): void {
    if (!this.recipe) {
      return;
    }
    this.favorites.toggle(this.recipe.id);
    this.fav = this.favorites.isFavorite(this.recipe.id);
  }

  difficultyLabel(): string {
    const m = this.recipe?.cookTimeMinutes ?? 30;
    if (m <= 20) {
      return 'Easy';
    }
    if (m <= 45) {
      return 'Medium';
    }
    return 'Hard';
  }

  servingText(): string {
    const r = this.recipe;
    if (!r) {
      return 'Serving';
    }
    const servings = r.servings?.trim();
    if (servings) {
      return `Serving ${servings}`;
    }
    const y = r.yieldText?.trim();
    if (!y) {
      return 'Serving';
    }
    const cleaned = y.replace(/^(serving|serves|makes)\s*:?\s*/i, '').trim();
    return cleaned ? `Serving ${cleaned}` : 'Serving';
  }

  descriptionText(): string {
    const r = this.recipe;
    if (!r) {
      return '';
    }
    const t = r.tips?.trim();
    if (t) {
      return t;
    }
    const y = r.yieldText?.trim();
    if (y) {
      return y;
    }
    return `Homemade ${r.title} — ${r.recipeKind ?? r.category}. Enjoy every bite.`;
  }

  parseIngredient(line: string): { name: string; qty: string } {
    const s = line.trim();
    const tail = s.match(/\s([\d./]+\s*[a-zA-Zµ]+)$/);
    if (tail && tail.index !== undefined) {
      return { name: s.slice(0, tail.index).trim(), qty: tail[1] };
    }
    return { name: s, qty: '' };
  }

  ingredientParts(): { name: string; qty: string }[] {
    return this.recipe?.ingredients.map((line) => this.parseIngredient(line)) ?? [];
  }

  async share(): Promise<void> {
    const r = this.recipe;
    if (!r) {
      return;
    }
    const body = `${r.title}
${r.recipeKind ? `Type: ${r.recipeKind}\n` : ''}${r.yieldText ? `${r.yieldText}\n` : ''}
Ingredients:
${r.ingredients.join('\n')}

Steps:
${r.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}
${r.tips ? `\nTips:\n${r.tips}` : ''}`;
    try {
      await navigator.share?.({ title: r.title, text: body });
    } catch {
      await navigator.clipboard.writeText(body);
      alert('Recipe copied to clipboard.');
    }
  }

  edit(): void {
    if (this.recipe) {
      void this.router.navigate(['/recipe', this.recipe.id, 'edit']);
    }
  }
}
