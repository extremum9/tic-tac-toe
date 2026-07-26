import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export type User = {
  id: string;
  username: string;
};

export type Credentials = {
  username: string;
  password: string;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly user = signal<User | null | undefined>(undefined);
  public readonly currentUser = this.user.asReadonly();

  public login(credentials: Credentials): Observable<User> {
    return this.http
      .post<User>('/users/authenticate', credentials)
      .pipe(tap((user) => this.user.set(user)));
  }

  public register(credentials: Credentials): Observable<User> {
    return this.http.post<User>('/users', credentials).pipe(tap((user) => this.user.set(user)));
  }
}
