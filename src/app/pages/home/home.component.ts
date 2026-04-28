import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  computed,
  ElementRef,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { UI_LIST_GROUPS } from '../../data/recipe-template';
import { groupLabel, type Recipe } from '../../models/recipe.model';
import { ChefProfileService } from '../../services/chef-profile.service';
import { RecipeImageService } from '../../services/recipe-image.service';
import { OnboardingService, RecipeStorageService } from '../../services/recipe-storage.service';
import { ToastService } from '../../services/toast.service';

function mealEmoji(label: string): string {
  const m: Record<string, string> = {
    Other: '⋯',
    Breakfast: '☀',
    Lunch: '🍽',
    Dinner: '🌙',
    Dessert: '🍰',
    Snacks: '🥨',
  };
  return m[label] ?? '•';
}

@Component({
  selector: 'am-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit, AfterViewInit {
  @ViewChild('searchInput') private searchInput?: ElementRef<HTMLInputElement>;
  readonly storage = inject(RecipeStorageService);
  private readonly images = inject(RecipeImageService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly onboarding = inject(OnboardingService);
  readonly chef = inject(ChefProfileService);

  readonly search = signal('');
  /** Meal slot (`category` field); empty = All */
  readonly mealFilter = signal<string>('');

  readonly compact = signal(false);

  readonly mealTiles: { key: string; label: string; emoji: string }[] = [
    { key: '', label: 'All', emoji: '✦' },
    ...UI_LIST_GROUPS.map((label) => ({
      key: label,
      label,
      emoji: mealEmoji(label),
    })),
  ];

  constructor() {
    if (!this.onboarding.isComplete()) {
      void this.router.navigateByUrl('/welcome');
    }
  }

  ngOnInit(): void {
    this.compact.set(this.route.snapshot.data['compact'] === true);
  }

  ngAfterViewInit(): void {
    if (this.compact()) {
      window.setTimeout(() => this.searchInput?.nativeElement.focus(), 0);
    }
  }

  readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const mf = this.mealFilter();
    let list = this.storage.recipes();
    if (mf) {
      list = list.filter((r) => r.category === mf);
    }
    if (!q) {
      return list;
    }
    return list.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        (r.recipeKind?.toLowerCase().includes(q) ?? false) ||
        r.category.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q)),
    );
  });

  readonly featured = computed(() => {
    const f = this.filtered();
    return f.slice(0, Math.min(4, f.length));
  });

  readonly weekPicks = computed(() => {
    const f = this.filtered();
    if (f.length <= 4) {
      return [] as Recipe[];
    }
    return f.slice(4, Math.min(8, f.length));
  });

  readonly sections = computed(() => {
    const map = new Map<string, Recipe[]>();
    for (const r of this.filtered()) {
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

  labelFor(recipe: Recipe): string {
    return groupLabel(recipe);
  }

  setMealFilter(key: string): void {
    this.mealFilter.set(key);
  }

  isMealActive(key: string): boolean {
    return this.mealFilter() === key;
  }

  scrollCategoriesIntoView(): void {
    document.querySelector('.cat-scroll')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  openRecipe(id: string): void {
    void this.router.navigate(['/recipe', id]);
  }

  addRecipe(): void {
    void this.router.navigate(['/recipe', 'new']);
  }

  editRecipe(id: string, ev?: Event): void {
    ev?.stopPropagation();
    void this.router.navigate(['/recipe', id, 'edit']);
  }

  deleteRecipe(r: Recipe, ev?: Event): void {
    ev?.stopPropagation();
    if (!confirm(`Delete “${r.title}”?`)) {
      return;
    }
    this.storage.delete(r.id);
    this.notifyBackup();
  }

  private notifyBackup(): void {
    this.toast.show(this.storage.backupToastText(), 8500);
  }
}
