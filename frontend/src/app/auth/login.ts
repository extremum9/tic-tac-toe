import { Component, signal } from '@angular/core';
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { FormsModule, NgForm } from '@angular/forms';
import { MatError, MatFormField, MatInput, MatLabel } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
  template: `
    <mat-card class="container max-w-lg">
      <mat-card-header class="justify-center mb-8">
        <mat-card-title class="text-2xl! font-medium!">Login</mat-card-title>
      </mat-card-header>

      <mat-card-content>
        @if (authenticationFailed()) {
          <span class="block mb-4 text-red-600 text-sm text-center">
            The email or password is incorrect
          </span>
        }

        <form class="grid gap-y-1.5" (ngSubmit)="submit(ngForm)" #ngForm="ngForm">
          <mat-form-field>
            <mat-label>Username</mat-label>
            <input
              matInput
              type="text"
              name="username"
              [(ngModel)]="form.username"
              minlength="3"
              required
              #username="ngModel"
            />
            @if (username.hasError('required')) {
              <mat-error>Username is <span class="font-medium">required</span></mat-error>
            } @else if (username.hasError('minlength')) {
              <mat-error
                >Username must be at least
                <span class="font-medium"
                  >{{ username.getError('minlength').requiredLength }} characters </span
                >long</mat-error
              >
            }
          </mat-form-field>

          <mat-form-field>
            <mat-label>Password</mat-label>
            <input
              matInput
              type="password"
              name="password"
              [(ngModel)]="form.password"
              minlength="8"
              required
              #password="ngModel"
            />
            @if (password.hasError('required')) {
              <mat-error>Password is <span class="font-medium">required</span></mat-error>
            } @else if (password.hasError('minlength')) {
              <mat-error
                >Password must be at least
                <span class="font-medium"
                  >{{ username.getError('minlength').requiredLength }} characters </span
                >long</mat-error
              >
            }
          </mat-form-field>

          <button matButton="filled" type="submit" [disabled]="submitted()">
            <span class="inline-flex items-center gap-x-2">
              Login
              @if (submitted()) {
                <mat-spinner class="flex-shrink-0" [diameter]="20" />
              }
            </span>
          </button>
        </form>
      </mat-card-content>
    </mat-card>
  `,
  imports: [
    MatCard,
    MatCardContent,
    FormsModule,
    MatFormField,
    MatInput,
    MatLabel,
    MatError,
    MatProgressSpinner,
    MatCardHeader,
    MatCardTitle,
    MatButton
  ]
})
export default class Login {
  protected readonly form = {
    username: signal(''),
    password: signal('')
  };

  protected readonly submitted = signal(false);
  protected readonly authenticationFailed = signal(false);

  protected submit(ngForm: NgForm): void {
    if (ngForm.invalid) {
      return;
    }
    this.submitted.set(true);
  }
}
