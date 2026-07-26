import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { createMockCredentials, createMockUser } from '../test-data';

import { AuthService, User } from './auth-service';

describe(`${AuthService.name}`, () => {
  const setup = async () => {
    const mockCredentials = createMockCredentials();
    const mockUser = createMockUser();
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()]
    });
    const httpTesting = TestBed.inject(HttpTestingController);
    const authService = TestBed.inject(AuthService);

    return { httpTesting, authService, mockCredentials, mockUser };
  };

  it('should login and store user', async () => {
    const { httpTesting, authService, mockCredentials, mockUser } = await setup();

    let actualUser: User | undefined;
    authService.login(mockCredentials).subscribe((fetchedUser) => (actualUser = fetchedUser));

    const req = httpTesting.expectOne({ method: 'POST', url: '/users/authenticate' });
    expect(req.request.body).toStrictEqual(mockCredentials);
    req.flush(mockUser);

    expect(actualUser).toBe(mockUser);
    expect(authService.currentUser()).toStrictEqual(mockUser);

    httpTesting.verify();
  });

  it('should register and store user', async () => {
    const { httpTesting, authService, mockCredentials, mockUser } = await setup();

    let actualUser: User | undefined;
    authService.register(mockCredentials).subscribe((fetchedUser) => (actualUser = fetchedUser));

    const req = httpTesting.expectOne({ method: 'POST', url: '/users' });
    expect(req.request.body).toStrictEqual(mockCredentials);
    req.flush(mockUser);

    expect(actualUser).toBe(mockUser);
    expect(authService.currentUser()).toStrictEqual(mockUser);

    httpTesting.verify();
  });
});
