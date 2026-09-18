import { Routes } from '@angular/router';

import HomePage from './home/home-page';
import { authGuard } from './auth/auth-guard';
import { abortMatchGuard } from './match/abort-match-guard';

const APP_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: HomePage
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login-page'),
    canActivate: [authGuard({ loggedIn: false, otherwise: '/' })]
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register-page'),
    canActivate: [authGuard({ loggedIn: false, otherwise: '/' })]
  },
  {
    path: 'match/:id',
    loadComponent: () => import('./match/match-page'),
    canActivate: [authGuard({ loggedIn: true, otherwise: '/login' })],
    canDeactivate: [abortMatchGuard]
  }
];

export default APP_ROUTES;
