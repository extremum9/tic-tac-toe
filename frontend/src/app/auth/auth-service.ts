import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { User } from '../models/user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  public login(credentials: { username: string; password: string }): Observable<User> {
    return this.http.post<User>('http://localhost:8000/api/users/authenticate', credentials);
  }
}
