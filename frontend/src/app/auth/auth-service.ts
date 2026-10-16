import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, EMPTY, Observable, tap } from 'rxjs';

import { SocketService } from '../socket-service';

export type User = {
  id: string;
  username: string;
  stats: {
    wins: number;
    losses: number;
    draws: number;
  };
};

export type Credentials = {
  username: string;
  password: string;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly socketService = inject(SocketService);

  private readonly user = signal<User | null | undefined>(undefined);
  public readonly currentUser = this.user.asReadonly();

  public login(credentials: Credentials): Observable<User> {
    return this.http
      .post<User>('/users/authenticate', credentials)
      .pipe(tap((user) => this.saveUser(user)));
  }

  public register(credentials: Credentials): Observable<User> {
    return this.http.post<User>('/users', credentials).pipe(tap((user) => this.saveUser(user)));
  }

  public getUser(): Observable<User> {
    return this.http.get<User>('/users/me').pipe(
      tap({
        next: (user) => this.saveUser(user),
        error: () => this.user.set(null)
      }),
      catchError(() => EMPTY)
    );
  }

  public logout(): Observable<void> {
    return this.http.post<void>('/users/logout', null).pipe(
      tap(() => {
        this.user.set(null);
        this.socketService.close();
      })
    );
  }

  private saveUser(user: User): void {
    this.user.set(user);
    this.socketService.connect();
  }
}
