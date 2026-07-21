import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { API_CONFIG } from '../api.config';

import { apiUrlInterceptor } from './api-url-interceptor';

describe(`${apiUrlInterceptor.name}`, () => {
  const setup = async () => {
    const fakeConfig = { apiUrl: 'https://api.tld' };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiUrlInterceptor])),
        provideHttpClientTesting(),
        {
          provide: API_CONFIG,
          useValue: fakeConfig
        }
      ]
    });
    const http = TestBed.inject(HttpClient);
    const httpTesting = TestBed.inject(HttpTestingController);

    return { http, httpTesting, fakeConfig };
  };

  test('should prepend the api url to the request', async () => {
    const { http, httpTesting, fakeConfig } = await setup();
    const fakeUrl = `${fakeConfig.apiUrl}/foo`;
    http.get('foo').subscribe();
    const fakeRequest = httpTesting.expectOne(fakeUrl);

    expect(fakeRequest.request.url).toBe(fakeUrl);
  });
});
