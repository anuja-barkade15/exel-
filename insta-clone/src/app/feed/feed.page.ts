import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { PostService } from '../posts/post.service';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatButtonModule, MatCardModule, RouterLink],
  template: `
    <mat-toolbar color="primary">
      <span>InstaClone</span>
      <span class="spacer"></span>
      <button mat-button routerLink="/create">Create</button>
      <button mat-button routerLink="/profile">Profile</button>
      <button mat-button (click)="logout()">Logout</button>
    </mat-toolbar>
    <div class="feed" *ngIf="(posts$ | async) as posts; else loading">
      <ng-container *ngIf="posts.length; else empty">
        <mat-card class="post" *ngFor="let post of posts">
          <mat-card-header>
            <mat-card-title>{{ post.caption || 'Post' }}</mat-card-title>
            <mat-card-subtitle>{{ toDate(post.createdAt) | date:'short' }}</mat-card-subtitle>
          </mat-card-header>
          <img *ngIf="post.mediaType === 'image'" [src]="post.mediaUrl" alt="post" />
          <video *ngIf="post.mediaType === 'video'" [src]="post.mediaUrl" controls></video>
          <mat-card-actions>
            <button mat-button (click)="like(post.id)">❤️ {{ post.likeCount }}</button>
            <span class="spacer"></span>
            <span>💬 {{ post.commentCount }}</span>
          </mat-card-actions>
        </mat-card>
      </ng-container>
    </div>
    <ng-template #loading><div class="feed">Loading...</div></ng-template>
    <ng-template #empty><div class="feed">No posts yet.</div></ng-template>
  `,
  styles: [
    `
      .spacer { flex: 1; }
      .feed { padding: 16px; display: grid; gap: 16px; }
      .post img, .post video { width: 100%; border-radius: 4px; }
    `,
  ],
})
export class FeedPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly postService = inject(PostService);

  readonly posts$ = this.postService.listFeed();

  async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/login');
  }

  like(id: string): void {
    this.postService.likePost(id);
  }

  toDate(value: unknown): Date | null {
    const anyValue: any = value as any;
    if (anyValue && typeof anyValue.toDate === 'function') {
      return anyValue.toDate();
    }
    return null;
  }
}
