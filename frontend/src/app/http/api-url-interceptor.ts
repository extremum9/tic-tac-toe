import { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { inject } from '@angular/core';

import { API_CONFIG } from '../api.config';

export const apiUrlInterceptor = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const config = inject(API_CONFIG);
  const cloned = request.clone({ url: `${config.apiUrl}/${request.url}` });

  return next(cloned);
};
