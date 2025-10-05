import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { PostService } from '../posts/post.service';

@Component({
  selector: 'app-create-post',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="container">
      <h2>Create post</h2>
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <mat-form-field appearance="outline" class="full">
          <mat-label>Caption</mat-label>
          <input matInput formControlName="caption" />
        </mat-form-field>
        <input type="file" accept="image/*,video/*" (change)="onFileSelected($event)" />
        <button mat-flat-button color="primary" [disabled]="!file || form.invalid || loading">
          {{ loading ? 'Uploading...' : 'Post' }}
        </button>
      </form>
    </div>
  `,
  styles: [
    `
      .container { padding: 16px; }
      .full { width: 100%; }
    `,
  ],
})
export class CreatePostPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly posts = inject(PostService);

  form = this.fb.group({ caption: [''] });
  file: File | null = null;
  loading = false;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.file = input.files && input.files[0] ? input.files[0] : null;
  }

  async onSubmit(): Promise<void> {
    if (!this.file) return;
    this.loading = true;
    try {
      await this.posts.createPost(this.file, this.form.value.caption ?? '');
      await this.router.navigateByUrl('/feed');
    } catch (e) {
      console.error(e);
      alert('Failed to create post');
    } finally {
      this.loading = false;
    }
  }
}
