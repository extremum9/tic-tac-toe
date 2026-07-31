import { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { inject } from '@angular/core';

import { APP_CONFIG } from '../providers';

export const apiUrlInterceptor = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const appConfig = inject(APP_CONFIG);
  const cloned = request.clone({ url: `${appConfig.apiUrl}${request.url}`, withCredentials: true });

  return next(cloned);
};
