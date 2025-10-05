import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'feed' },
  { path: 'login', loadComponent: () => import('./login/login.page').then(m => m.LoginPage) },
  { path: 'register', loadComponent: () => import('./register/register.page').then(m => m.RegisterPage) },
  {
    path: 'feed',
    canActivate: [authGuard],
    loadComponent: () => import('./feed/feed.page').then(m => m.FeedPage)
  },
  {
    path: 'create',
    canActivate: [authGuard],
    loadComponent: () => import('./create-post/create-post.page').then(m => m.CreatePostPage)
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./profile/profile.page').then(m => m.ProfilePage)
  },
  { path: '**', redirectTo: 'feed' }
];
