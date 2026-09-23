import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { expect, Mocked } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Subject } from 'rxjs';

import { createMockCredentials } from '../../test-data';
import { provideDisabledAnimations } from '../../providers';
import { AuthService, User } from '../auth-service';

import RegisterPage from './register-page';

describe(`${RegisterPage.name}`, () => {
  const setup = async () => {
    const mockCredentials = createMockCredentials();

    const mockAuthService: Pick<Mocked<AuthService>, 'register'> = {
      register: vi.fn().mockName('AuthService.register')
    };
    const register$ = new Subject<User>();
    mockAuthService.register.mockReturnValue(register$);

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
    TestBed.createComponent(RegisterPage);

    const usernameInput = page.getByLabelText('Username');
    const passwordInput = page.getByLabelText('Password');
    const validationErrorMessage = page.getByCss('mat-error');
    const submitButton = page.getByRole('button', { name: 'Register' });

    return {
      mockCredentials,
      mockAuthService,
      register$,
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
    await expect.element(title).toHaveTextContent('Register');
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
    expect(mockAuthService.register).not.toHaveBeenCalled();
  });

  it('should display login link', async () => {
    await setup();
    const loginLink = page.getByRole('link', { name: 'Login' });

    await expect.element(loginLink).toBeVisible();
    await expect.element(loginLink).toHaveAttribute('href', '/login');
  });

  it('should call authService.register and redirect on success', async () => {
    const {
      mockCredentials,
      mockAuthService,
      register$,
      usernameInput,
      passwordInput,
      submitButton
    } = await setup();
    const navigateByUrlSpy = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);

    await usernameInput.fill(mockCredentials.username);
    await passwordInput.fill(mockCredentials.password);
    await submitButton.click();

    expect(mockAuthService.register).toHaveBeenCalledWith(mockCredentials);

    register$.next({} as User);

    expect(navigateByUrlSpy).toHaveBeenCalledWith('/');
  });

  it('should call authService.register and display error message on failure', async () => {
    const {
      mockCredentials,
      mockAuthService,
      register$,
      usernameInput,
      passwordInput,
      submitButton
    } = await setup();

    const errorMessage = page.getByText('Try again with another username');
    await expect.element(errorMessage).not.toBeInTheDocument();

    await usernameInput.fill(mockCredentials.username);
    await passwordInput.fill(mockCredentials.password);

    await submitButton.click();

    await expect.element(submitButton.getByCss('mat-spinner')).toBeVisible();
    expect(mockAuthService.register).toHaveBeenCalledWith(mockCredentials);

    register$.error(new Error());

    await expect.element(submitButton.getByCss('mat-spinner')).not.toBeInTheDocument();
    await expect.element(errorMessage).toBeInTheDocument();
  });
});
