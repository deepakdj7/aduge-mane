export interface Recipe {
  id: string;
  title: string;
  ingredients: string[];
  steps: string[];
  updatedAt: string;
  imageUrl?: string | null;
  imageAsset?: string | null;
  rating: number;
  reviewCount: number;
  cookTimeMinutes: number;
  servings?: string | null;
  category: string;
  tags: string[];
  yieldText?: string | null;
  tips?: string | null;
  recipeKind?: string | null;
}

export function groupLabel(r: Recipe): string {
  if (r.recipeKind && r.recipeKind.length > 0) {
    return r.recipeKind;
  }
  return r.category;
}

export function parseRecipeFromJson(json: Record<string, unknown>): Recipe {
  return {
    id: String(json['id']),
    title: String(json['title']),
    ingredients: (json['ingredients'] as string[]) ?? [],
    steps: (json['steps'] as string[]) ?? [],
    updatedAt: String(json['updatedAt']),
    imageUrl: (json['imageUrl'] as string) ?? null,
    imageAsset: (json['imageAsset'] as string) ?? null,
    rating: Number((json['rating'] as number) ?? 4.8),
    reviewCount: Number((json['reviewCount'] as number) ?? 0),
    cookTimeMinutes: Number((json['cookTimeMinutes'] as number) ?? 10),
    servings: parseServings((json['servings'] as string | number | null) ?? null),
    category: String((json['category'] as string) ?? 'Other'),
    tags: (json['tags'] as string[]) ?? [],
    yieldText: (json['yieldText'] as string) ?? null,
    tips: (json['tips'] as string) ?? null,
    recipeKind: parseKind((json['recipeKind'] as string) ?? null),
  };
}

function parseKind(s: string | null): string | null {
  if (s == null || s.trim() === '') {
    return null;
  }
  return s.trim();
}

function parseServings(v: string | number | null): string | null {
  if (v == null) {
    return null;
  }
  const s = String(v).trim();
  return s.length > 0 ? s : null;
}

export function recipeToJson(r: Recipe): Record<string, unknown> {
  const o: Record<string, unknown> = {
    id: r.id,
    title: r.title,
    ingredients: r.ingredients,
    steps: r.steps,
    updatedAt: r.updatedAt,
    rating: r.rating,
    reviewCount: r.reviewCount,
    cookTimeMinutes: r.cookTimeMinutes,
    category: r.category,
    tags: r.tags,
  };
  if (r.imageUrl) {
    o['imageUrl'] = r.imageUrl;
  }
  if (r.imageAsset) {
    o['imageAsset'] = r.imageAsset;
  }
  if (r.servings != null) {
    o['servings'] = r.servings;
  }
  if (r.yieldText) {
    o['yieldText'] = r.yieldText;
  }
  if (r.tips) {
    o['tips'] = r.tips;
  }
  if (r.recipeKind) {
    o['recipeKind'] = r.recipeKind;
  }
  return o;
}
