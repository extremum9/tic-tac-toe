import { Routes } from '@angular/router';

import Home from './home/home';
import { authGuard } from './auth/auth-guard';

const APP_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: Home
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login'),
    canActivate: [authGuard({ loggedIn: false, otherwise: '/' })]
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register'),
    canActivate: [authGuard({ loggedIn: false, otherwise: '/' })]
  }
];

export default APP_ROUTES;
