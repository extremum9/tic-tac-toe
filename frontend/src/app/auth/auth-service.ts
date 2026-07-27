import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, EMPTY, Observable, tap } from 'rxjs';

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

  public getUser(): Observable<User> {
    return this.http.get<User>('/users/me').pipe(
      tap({
        next: (user) => this.user.set(user),
        error: () => this.user.set(null)
      }),
      catchError(() => EMPTY)
    );
  }

  public logout(): Observable<string> {
    return this.http
      .post<string>('/users/logout', null, { responseType: 'text' })
      .pipe(tap(() => this.user.set(null)));
  }
}
