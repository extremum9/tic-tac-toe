import { TestBed } from '@angular/core/testing';
import { expect, Mocked } from 'vitest';
import { Subject } from 'rxjs';
import { provideRouter, Router } from '@angular/router';
import { page, userEvent } from 'vitest/browser';

import { createMockCredentials } from '../../test-data';
import { provideDisabledAnimations } from '../../providers';
import { AuthService, User } from '../auth-service';

import LoginPage from './login-page';

describe(`${LoginPage.name}`, () => {
  const setup = async () => {
    const mockCredentials = createMockCredentials();

    const mockAuthService: Pick<Mocked<AuthService>, 'login'> = {
      login: vi.fn().mockName('AuthService.login')
    };
    const login$ = new Subject<User>();
    mockAuthService.login.mockReturnValue(login$);

    TestBed.configureTestingModule({
      providers: [
        provideDisabledAnimations(),
        provideRouter([]),
        {
          provide: AuthService,
          useValue: mockAuthService
        }
      ]
    });
    TestBed.createComponent(LoginPage);

    const usernameInput = page.getByLabelText('Username');
    const passwordInput = page.getByLabelText('Password');
    const validationErrorMessage = page.getByCss('mat-error');
    const submitButton = page.getByRole('button', { name: 'Login' });

    return {
      mockCredentials,
      mockAuthService,
      login$,
      usernameInput,
      passwordInput,
      validationErrorMessage,
      submitButton
    };
  };

  it('should display title', async () => {
    await setup();
    const title = page.getByCss('mat-card-title');

    await expect.element(title).toBeVisible();
    await expect.element(title).toHaveTextContent('Login');
  });

  it('should display validation error messages if fields are touched and invalid', async () => {
    const { usernameInput, passwordInput, validationErrorMessage } = await setup();

    await expect.element(usernameInput).toBeVisible();

    await usernameInput.fill('');
    await userEvent.tab();

    await expect.element(validationErrorMessage).toHaveTextContent('Username is required');

    await usernameInput.fill('ab');

    await expect
      .element(validationErrorMessage.nth(0))
      .toHaveTextContent('Username must be at least 3 characters long');

    await usernameInput.fill('abc');

    await expect.element(passwordInput).toBeVisible();
    await expect.element(passwordInput).toHaveAttribute('type', 'password');

    await passwordInput.fill('');
    await userEvent.tab();

    await expect.element(validationErrorMessage).toHaveTextContent('Password is required');

    await passwordInput.fill('1234');

    await expect
      .element(validationErrorMessage)
      .toHaveTextContent('Password must be at least 8 characters long');
  });

  it('should display validation error messages on submit if form is invalid', async () => {
    const { mockAuthService, validationErrorMessage, submitButton } = await setup();
    await expect.element(submitButton).toBeVisible();

    await submitButton.click();

    await expect.element(validationErrorMessage.nth(0)).toHaveTextContent('Username is required');
    await expect.element(validationErrorMessage.nth(1)).toHaveTextContent('Password is required');
    expect(mockAuthService.login).not.toHaveBeenCalled();
  });

  it('should display register link', async () => {
    await setup();
    const registerLink = page.getByRole('link', { name: 'Register' });

    await expect.element(registerLink).toBeVisible();
    await expect.element(registerLink).toHaveAttribute('href', '/register');
  });

  it('should call authService.login and redirect on success', async () => {
    const { mockCredentials, mockAuthService, login$, usernameInput, passwordInput, submitButton } =
      await setup();
    const navigateByUrlSpy = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);

    await usernameInput.fill(mockCredentials.username);
    await passwordInput.fill(mockCredentials.password);
    await submitButton.click();

    expect(mockAuthService.login).toHaveBeenCalledWith(mockCredentials);

    login$.next({} as User);

    expect(navigateByUrlSpy).toHaveBeenCalledWith('/');
  });

  it('should call authService.login and display error message on failure', async () => {
    const { mockCredentials, mockAuthService, login$, usernameInput, passwordInput, submitButton } =
      await setup();

    const errorMessage = page.getByText('The email or password is incorrect');
    await expect.element(errorMessage).not.toBeInTheDocument();

    await usernameInput.fill(mockCredentials.username);
    await passwordInput.fill(mockCredentials.password);

    await submitButton.click();

    await expect.element(submitButton.getByCss('mat-spinner')).toBeVisible();
    expect(mockAuthService.login).toHaveBeenCalledWith(mockCredentials);

    login$.error(new Error());

    await expect.element(submitButton.getByCss('mat-spinner')).not.toBeInTheDocument();
    await expect.element(errorMessage).toBeInTheDocument();
  });
});
