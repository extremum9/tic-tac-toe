import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';

import { AuthService } from './auth-service';

export type AuthGuardOptions = {
  loggedIn: boolean;
  otherwise: string;
};

export const authGuard = (options: AuthGuardOptions): CanActivateFn => {
  const { loggedIn, otherwise } = options;

  return () => {
    const router = inject(Router);
    const currentUser = inject(AuthService).currentUser;

    return toObservable(currentUser).pipe(
      filter((user) => user !== undefined),
      map((user) => !!user === loggedIn || router.parseUrl(otherwise))
    );
  };
};
