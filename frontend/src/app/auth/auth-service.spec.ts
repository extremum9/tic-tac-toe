import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Mocked } from 'vitest';

import { createMockCredentials, createMockUser } from '../test-data';
import { SocketService } from '../socket-service';

import { AuthService, User } from './auth-service';

describe(`${AuthService.name}`, () => {
  const setup = async () => {
    const mockCredentials = createMockCredentials();
    const mockUser = createMockUser();
    const mockSocketService: Pick<Mocked<SocketService>, 'connect' | 'close'> = {
      connect: vi.fn().mockName('SocketService.connect').mockReturnValue(undefined),
      close: vi.fn().mockName('SocketService.close').mockReturnValue(undefined)
    };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClientTesting(),
        {
          provide: SocketService,
          useValue: mockSocketService
        }
      ]
    });
    const httpTesting = TestBed.inject(HttpTestingController);
    const authService = TestBed.inject(AuthService);

    return { httpTesting, authService, mockSocketService, mockCredentials, mockUser };
  };

  it('should login and save user', async () => {
    const { httpTesting, authService, mockSocketService, mockCredentials, mockUser } =
      await setup();

    let actualUser: User | undefined;
    authService.login(mockCredentials).subscribe((fetchedUser) => (actualUser = fetchedUser));

    const mockRequest = httpTesting.expectOne({ method: 'POST', url: '/users/authenticate' });
    expect(mockRequest.request.body).toStrictEqual(mockCredentials);
    mockRequest.flush(mockUser);

    expect(actualUser).toBe(mockUser);
    expect(authService.currentUser()).toStrictEqual(mockUser);
    expect(mockSocketService.connect).toHaveBeenCalledOnce();

    httpTesting.verify();
  });

  it('should register and save user', async () => {
    const { httpTesting, authService, mockSocketService, mockCredentials, mockUser } =
      await setup();

    let actualUser: User | undefined;
    authService.register(mockCredentials).subscribe((fetchedUser) => (actualUser = fetchedUser));

    const mockRequest = httpTesting.expectOne({ method: 'POST', url: '/users' });
    expect(mockRequest.request.body).toStrictEqual(mockCredentials);
    mockRequest.flush(mockUser);

    expect(actualUser).toBe(mockUser);
    expect(authService.currentUser()).toStrictEqual(mockUser);
    expect(mockSocketService.connect).toHaveBeenCalledOnce();

    httpTesting.verify();
  });

  it('should get user and save it', async () => {
    const { httpTesting, authService, mockSocketService, mockUser } = await setup();

    let actualUser: User | undefined;
    authService.getUser().subscribe((fetchedUser) => (actualUser = fetchedUser));

    const mockRequest = httpTesting.expectOne({ method: 'GET', url: '/users/me' });
    mockRequest.flush(mockUser);

    expect(actualUser).toBe(mockUser);
    expect(authService.currentUser()).toStrictEqual(mockUser);
    expect(mockSocketService.connect).toHaveBeenCalledOnce();

    httpTesting.verify();
  });

  it('should set user to null if getting user fails', async () => {
    const { httpTesting, authService } = await setup();

    expect(authService.currentUser()).toBeUndefined();

    let emitted = false;
    let completed = false;
    authService.getUser().subscribe({
      next: () => (emitted = true),
      complete: () => (completed = true)
    });

    const mockRequest = httpTesting.expectOne({ method: 'GET', url: '/users/me' });
    mockRequest.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

    expect(emitted).toBe(false);
    expect(completed).toBe(true);
    expect(authService.currentUser()).toBeNull();

    httpTesting.verify();
  });

  it('should logout and clear user', async () => {
    const { httpTesting, authService, mockSocketService } = await setup();

    let called = false;
    authService.logout().subscribe(() => (called = true));

    httpTesting.expectOne({ method: 'POST', url: '/users/logout' }).flush(null);

    expect(called).toBe(true);
    expect(authService.currentUser()).toBeNull();
    expect(mockSocketService.close).toHaveBeenCalledOnce();

    httpTesting.verify();
  });
});
