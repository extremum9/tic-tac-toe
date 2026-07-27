import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { API_CONFIG } from '../providers';

import { apiUrlInterceptor } from './api-url-interceptor';

describe(`${apiUrlInterceptor.name}`, () => {
  const setup = async () => {
    const mockConfig = { apiUrl: 'https://api.tld' };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiUrlInterceptor])),
        provideHttpClientTesting(),
        {
          provide: API_CONFIG,
          useValue: mockConfig
        }
      ]
    });
    const http = TestBed.inject(HttpClient);
    const httpTesting = TestBed.inject(HttpTestingController);

    return { http, httpTesting, mockConfig };
  };

  it('should prepend api url and attach session cookie to request', async () => {
    const { http, httpTesting, mockConfig } = await setup();
    const mockUrl = `${mockConfig.apiUrl}/foo`;
    http.get('/foo').subscribe();
    const mockRequest = httpTesting.expectOne(mockUrl);

    expect(mockRequest.request.url).toBe(mockUrl);
    expect(mockRequest.request.withCredentials).toBe(true);
  });
});
