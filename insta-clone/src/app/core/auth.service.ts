import { Injectable, inject } from '@angular/core';
import { Auth, User, authState, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from '@angular/fire/auth';
import { Firestore, Timestamp, doc, docData, serverTimestamp, setDoc } from '@angular/fire/firestore';
import { Observable, switchMap, of } from 'rxjs';

export interface UserProfile {
  uid: string;
  displayName: string;
  username: string;
  photoURL: string | null;
  bio: string;
  createdAt: Timestamp;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth: Auth = inject(Auth);
  private readonly firestore: Firestore = inject(Firestore);

  readonly user$: Observable<User | null> = authState(this.auth);

  readonly profile$: Observable<UserProfile | null> = this.user$.pipe(
    switchMap((user) => {
      if (!user) return of(null);
      const ref = doc(this.firestore, 'users', user.uid);
      return docData(ref) as Observable<UserProfile>;
    })
  );

  async register(email: string, password: string, displayName: string, username: string): Promise<User> {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    await updateProfile(cred.user, { displayName });
    const profile: UserProfile = {
      uid: cred.user.uid,
      displayName,
      username,
      photoURL: cred.user.photoURL ?? null,
      bio: '',
      createdAt: serverTimestamp() as unknown as Timestamp
    };
    await setDoc(doc(this.firestore, 'users', cred.user.uid), profile);
    return cred.user;
  }

  async login(email: string, password: string): Promise<User> {
    const cred = await signInWithEmailAndPassword(this.auth, email, password);
    return cred.user;
  }

  logout(): Promise<void> {
    return signOut(this.auth);
  }
}
