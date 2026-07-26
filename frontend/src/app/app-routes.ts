import { Routes } from '@angular/router';

const APP_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login'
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
