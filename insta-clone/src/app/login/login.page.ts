import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule, MatCardModule, MatIconModule],
  template: `
    <div class="auth-container">
      <mat-card>
        <h2>Login</h2>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="full">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" required />
          </mat-form-field>
          <mat-form-field appearance="outline" class="full">
            <mat-label>Password</mat-label>
            <input matInput type="password" formControlName="password" required />
          </mat-form-field>
          <button mat-flat-button color="primary" class="full" [disabled]="form.invalid || loading">
            {{ loading ? 'Signing in...' : 'Login' }}
          </button>
        </form>
        <div class="muted">Don't have an account? <a routerLink="/register">Register</a></div>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .auth-container {
        display: grid;
        place-items: center;
        min-height: 100dvh;
        padding: 16px;
      }
      mat-card {
        width: 100%;
        max-width: 360px;
        padding: 8px 16px 16px;
      }
      .full {
        width: 100%;
      }
      form {
        display: grid;
        gap: 12px;
        margin-top: 8px;
      }
      h2 { margin: 8px 0 0; }
      .muted { margin-top: 8px; font-size: 13px; color: #666; }
    `,
  ],
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  loading = false;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;
    this.loading = true;
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.login(email!, password!);
      await this.router.navigateByUrl('/feed');
    } catch (err) {
      console.error(err);
      alert('Login failed');
    } finally {
      this.loading = false;
    }
  }
}
