import { Routes } from '@angular/router';

export const routes: Routes = [
  /* Landing: root always resolves to welcome (see also manifest start_url). */
  { path: '', pathMatch: 'full', redirectTo: '/welcome' },
  {
    path: 'welcome',
    loadComponent: () =>
      import('./pages/welcome/welcome.component').then((m) => m.WelcomeComponent),
  },
  {
    path: 'recipe/new',
    loadComponent: () =>
      import('./pages/recipe-edit/recipe-edit.component').then((m) => m.RecipeEditComponent),
    data: { mode: 'new' },
  },
  {
    path: 'recipe/:id/edit',
    loadComponent: () =>
      import('./pages/recipe-edit/recipe-edit.component').then((m) => m.RecipeEditComponent),
    data: { mode: 'edit' },
  },
  {
    path: 'recipe/:id',
    loadComponent: () =>
      import('./pages/recipe-detail/recipe-detail.component').then((m) => m.RecipeDetailComponent),
  },
  {
    path: '',
    loadComponent: () => import('./shell/main-shell.component').then((m) => m.MainShellComponent),
    children: [
      {
        path: 'home',
        loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'search',
        loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
        data: { compact: true },
      },
      {
        path: 'saved',
        loadComponent: () => import('./pages/saved/saved.component').then((m) => m.SavedComponent),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
      },
    ],
  },
  { path: '**', redirectTo: '/welcome' },
];
