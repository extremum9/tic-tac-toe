import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatProgressSpinnerHarness } from '@angular/material/progress-spinner/testing';
import { Mocked } from 'vitest';
import { page } from 'vitest/browser';
import { Subject } from 'rxjs';

import { createMockCredentials, createMockUser } from '../../test-data';
import { provideDisabledAnimations } from '../../providers';
import { AuthService, User } from '../auth-service';

import Register from './register';

describe(`${Register.name}`, () => {
  const setup = async () => {
    const mockCredentials = createMockCredentials();
    const mockUser = createMockUser();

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
    const fixture = TestBed.createComponent(Register);
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const getUsernameFormFieldHarness = () =>
      loader.getHarness(MatFormFieldHarness.with({ floatingLabelText: 'Username' }));
    const getUsernameInputHarness = () =>
      loader.getHarness(MatInputHarness.with({ label: 'Username' }));
    const getPasswordFormFieldHarness = () =>
      loader.getHarness(MatFormFieldHarness.with({ floatingLabelText: 'Password' }));
    const getPasswordInputHarness = () =>
      loader.getHarness(MatInputHarness.with({ label: 'Password' }));
    const getSubmitButtonHarness = () =>
      loader.getHarness(MatButtonHarness.with({ buttonType: 'submit', text: 'Register' }));

    return {
      mockCredentials,
      mockUser,
      mockAuthService,
      register$,
      loader,
      getUsernameFormFieldHarness,
      getUsernameInputHarness,
      getPasswordFormFieldHarness,
      getPasswordInputHarness,
      getSubmitButtonHarness
    };
  };

  it('should display title', async () => {
    const { loader } = await setup();
    const title = await (await loader.getHarness(MatCardHarness)).getTitleText();

    expect(title).toBe('Register');
  });

  it('should display error messages if fields are touched and invalid', async () => {
    const {
      getUsernameFormFieldHarness,
      getUsernameInputHarness,
      getPasswordFormFieldHarness,
      getPasswordInputHarness
    } = await setup();

    const usernameFormFieldHarness = await getUsernameFormFieldHarness();
    const usernameInputHarness = await getUsernameInputHarness();

    await usernameInputHarness.focus();
    await usernameInputHarness.blur();

    expect((await usernameFormFieldHarness.getTextErrors())[0]).toContain('Username is required');

    await usernameInputHarness.setValue('ab');

    expect((await usernameFormFieldHarness.getTextErrors())[0]).toContain(
      'Username must be at least 3 characters long'
    );

    const passwordFormFieldHarness = await getPasswordFormFieldHarness();
    const passwordInputHarness = await getPasswordInputHarness();

    await passwordInputHarness.focus();
    await passwordInputHarness.blur();

    expect((await passwordFormFieldHarness.getTextErrors())[0]).toContain('Password is required');

    await passwordInputHarness.setValue('1234');

    expect((await passwordFormFieldHarness.getTextErrors())[0]).toContain(
      'Password must be at least 8 characters long'
    );
  });

  it('should display error messages on submit if form is invalid', async () => {
    const {
      mockAuthService,
      getUsernameFormFieldHarness,
      getPasswordFormFieldHarness,
      getSubmitButtonHarness
    } = await setup();
    await (await getSubmitButtonHarness()).click();

    const usernameFormFieldHarness = await getUsernameFormFieldHarness();
    expect((await usernameFormFieldHarness.getTextErrors())[0]).toContain('Username is required');

    const passwordFormFieldHarness = await getPasswordFormFieldHarness();
    expect((await passwordFormFieldHarness.getTextErrors())[0]).toContain('Password is required');

    expect(mockAuthService.register).not.toHaveBeenCalled();
  });

  it('should display link to login page', async () => {
    await setup();

    const registerLink = page.getByRole('link', { name: 'Login' });

    await expect.element(registerLink).toHaveAttribute('href', '/login');
  });

  it('should call authService.register and redirect on success', async () => {
    const {
      mockCredentials,
      mockAuthService,
      register$,
      getUsernameInputHarness,
      getPasswordInputHarness,
      getSubmitButtonHarness
    } = await setup();
    const navigateByUrlSpy = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);

    await (await getUsernameInputHarness()).setValue(mockCredentials.username);
    await (await getPasswordInputHarness()).setValue(mockCredentials.password);
    await (await getSubmitButtonHarness()).click();

    expect(mockAuthService.register).toHaveBeenCalledWith(mockCredentials);

    register$.next({} as User);

    expect(navigateByUrlSpy).toHaveBeenCalledWith('/');
  });

  it('should call authService.register and display error message on failure', async () => {
    const {
      mockCredentials,
      mockAuthService,
      register$,
      getUsernameInputHarness,
      getPasswordInputHarness,
      getSubmitButtonHarness
    } = await setup();

    const errorMessage = page.getByText('Try again with another username');
    await expect.element(errorMessage).not.toBeInTheDocument();

    await (await getUsernameInputHarness()).setValue(mockCredentials.username);
    await (await getPasswordInputHarness()).setValue(mockCredentials.password);

    const submitButtonHarness = await getSubmitButtonHarness();
    await submitButtonHarness.click();

    expect(await submitButtonHarness.hasHarness(MatProgressSpinnerHarness)).toBe(true);
    expect(mockAuthService.register).toHaveBeenCalledWith(mockCredentials);

    register$.error(new Error());

    expect(await submitButtonHarness.hasHarness(MatProgressSpinnerHarness)).toBe(false);
    await expect.element(errorMessage).toBeInTheDocument();
  });
});
