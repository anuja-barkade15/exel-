import { Injectable, inject } from '@angular/core';
import { Firestore, Timestamp, addDoc, collection, collectionData, doc, docData, increment, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from '@angular/fire/firestore';
import { Storage, getDownloadURL, ref, uploadBytesResumable } from '@angular/fire/storage';
import { Auth } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { Post, Comment } from './post.model';

@Injectable({ providedIn: 'root' })
export class PostService {
  private readonly firestore = inject(Firestore);
  private readonly storage = inject(Storage);
  private readonly auth = inject(Auth);

  listFeed(limitCount = 50): Observable<Post[]> {
    const postsRef = collection(this.firestore, 'posts');
    const q = query(postsRef, orderBy('createdAt', 'desc'));
    return collectionData(q, { idField: 'id' }) as unknown as Observable<Post[]>;
  }

  getPost(id: string): Observable<Post> {
    const ref = doc(this.firestore, 'posts', id);
    return docData(ref, { idField: 'id' }) as unknown as Observable<Post>;
  }

  async createPost(file: File, caption: string): Promise<string> {
    const user = this.auth.currentUser;
    if (!user) throw new Error('Not authenticated');

    const mediaPath = `posts/${user.uid}/${Date.now()}_${file.name}`;
    const storageRef = ref(this.storage, mediaPath);
    await uploadBytesResumable(storageRef, file);
    const mediaUrl = await getDownloadURL(storageRef);

    const mediaType: 'image' | 'video' = file.type.startsWith('video') ? 'video' : 'image';

    const post: Omit<Post, 'id'> = {
      uid: user.uid,
      caption,
      mediaUrl,
      mediaType,
      likeCount: 0,
      commentCount: 0,
      createdAt: serverTimestamp() as unknown as Timestamp,
    };

    const postsRef = collection(this.firestore, 'posts');
    const created = await addDoc(postsRef, post as any);
    return created.id;
  }

  async likePost(postId: string): Promise<void> {
    const ref = doc(this.firestore, 'posts', postId);
    await updateDoc(ref, { likeCount: increment(1) });
  }

  async addComment(postId: string, text: string): Promise<void> {
    const user = this.auth.currentUser;
    if (!user) throw new Error('Not authenticated');

    const commentsRef = collection(this.firestore, 'posts', postId, 'comments');
    const comment: Omit<Comment, 'id'> = {
      postId,
      uid: user.uid,
      text,
      createdAt: serverTimestamp() as unknown as Timestamp,
    };
    await addDoc(commentsRef, comment as any);
    const postRef = doc(this.firestore, 'posts', postId);
    await updateDoc(postRef, { commentCount: increment(1) });
  }
}
