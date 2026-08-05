import { Routes } from '@angular/router';

import Home from './home/home';

const APP_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: Home
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login')
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register')
  }
];

export default APP_ROUTES;
