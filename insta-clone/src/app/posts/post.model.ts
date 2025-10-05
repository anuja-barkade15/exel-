import { Timestamp } from '@angular/fire/firestore';

export interface Post {
  id: string;
  uid: string;
  caption: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  likeCount: number;
  commentCount: number;
  createdAt: Timestamp;
}

export interface Comment {
  id: string;
  postId: string;
  uid: string;
  text: string;
  createdAt: Timestamp;
}
