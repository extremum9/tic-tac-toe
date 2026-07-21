import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type User = {
  id: string;
  username: string;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  public login(credentials: { username: string; password: string }): Observable<User> {
    return this.http.post<User>('users/authenticate', credentials);
  }
}
