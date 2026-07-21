import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { User } from '../models/user';
import { API_CONFIG } from '../api.config';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(API_CONFIG);

  public login(credentials: { username: string; password: string }): Observable<User> {
    return this.http.post<User>(`${this.apiConfig.apiUrl}/users/authenticate`, credentials);
  }
}
