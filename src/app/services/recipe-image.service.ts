import { Injectable, inject } from '@angular/core';
import { Location } from '@angular/common';

import type { Recipe } from '../models/recipe.model';

const PLACEHOLDERS = [
  'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&q=80',
  'https://images.unsplash.com/photo-1493770348161-36963ae26645?w=800&q=80',
  'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80',
];

function stableIndex(id: string): number {
  let n = 0;
  for (let i = 0; i < id.length; i++) {
    n += id.charCodeAt(i);
  }
  return n % PLACEHOLDERS.length;
}

@Injectable({ providedIn: 'root' })
export class RecipeImageService {
  private readonly loc = inject(Location);

  /** URL for <img [src]> */
  displayUrl(recipe: Recipe): string {
    if (recipe.imageUrl?.trim()) {
      return recipe.imageUrl.trim();
    }
    if (recipe.imageAsset?.trim()) {
      const p = recipe.imageAsset.trim().replace(/^\/+/, '');
      return this.loc.prepareExternalUrl('/' + p);
    }
    return PLACEHOLDERS[stableIndex(recipe.id)];
  }
}
