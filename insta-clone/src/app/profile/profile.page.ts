import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  template: `
    <div class="container" *ngIf="(auth.profile$ | async) as profile; else loading">
      <h2>{{ profile.displayName }}</h2>
      <p>@{{ profile.username }}</p>
      <p>{{ profile.bio || 'No bio yet.' }}</p>
      <button mat-stroked-button>Edit profile (stub)</button>
      <h3>Posts</h3>
      <p>Posts grid will be here.</p>
    </div>
    <ng-template #loading>
      <div class="container">Loading...</div>
    </ng-template>
  `,
  styles: [
    `
      .container { padding: 16px; }
    `,
  ],
})
export class ProfilePage {
  readonly auth = inject(AuthService);
}
