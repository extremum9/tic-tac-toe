import { InjectionToken, Provider } from '@angular/core';

type ApiConfig = {
  apiUrl: string;
};

export const API_CONFIG = new InjectionToken<ApiConfig>('ApiConfig');

export const provideApiConfig = async (): Promise<Provider> => {
  const response = await fetch('/config.json');
  const config = await response.json();

  return { provide: API_CONFIG, useValue: config };
};
