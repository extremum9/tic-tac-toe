import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export type User = {
  id: string;
  username: string;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly user = signal<User | null | undefined>(undefined);

  public login(credentials: { username: string; password: string }): Observable<User> {
    return this.http
      .post<User>('users/authenticate', credentials)
      .pipe(tap((user) => this.user.set(user)));
  }
}
