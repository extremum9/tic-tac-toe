import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { createFakeCredentials, createFakeUser } from '../test-data';

import { AuthService, User } from './auth-service';

describe(`${AuthService.name}`, () => {
  const setup = async () => {
    const fakeCredentials = createFakeCredentials();
    const fakeUser = createFakeUser();
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()]
    });
    const httpTesting = TestBed.inject(HttpTestingController);
    const authService = TestBed.inject(AuthService);

    return { httpTesting, authService, fakeCredentials, fakeUser };
  };

  test('should login and store user', async () => {
    const { httpTesting, authService, fakeCredentials, fakeUser } = await setup();

    let actualUser: User | undefined;
    authService.login(fakeCredentials).subscribe((fetchedUser) => (actualUser = fetchedUser));

    const req = httpTesting.expectOne({ method: 'POST', url: '/users/authenticate' });
    expect(req.request.body).toStrictEqual(fakeCredentials);
    req.flush(fakeUser);

    expect(actualUser).toBe(fakeUser);
    expect(authService.currentUser()).toStrictEqual(fakeUser);

    httpTesting.verify();
  });
});
