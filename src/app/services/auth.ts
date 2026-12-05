import { inject, Service } from '@angular/core';
import { Router } from '@angular/router';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, getFirestore, setDoc } from 'firebase/firestore';

@Service()
export class Auth {
  private auth = getAuth();
  private router = inject(Router);
  private db = getFirestore();
  currentUser: any = null;

  async signUp(nom: any, prenom: any, age: any, email: any, password: any, photo: any) {
    // création compte dans Firebase Auth
    const result = await createUserWithEmailAndPassword(this.auth, email, password);

    const newUser = {
      uid: result.user.uid,
      nom: nom,
      prenom: prenom,
      age: age,
      email: email,
      photo: photo,
      role: 'user',
      active: true,
    };

    await setDoc(doc(this.db, 'users', newUser.uid), newUser);
    this.currentUser = newUser;
  }

  async signin(email: any, password: any) {
    const result = await signInWithEmailAndPassword(this.auth, email, password);
    const snap = await getDoc(doc(this.db, 'users', result.user.uid));
    const user: any = snap.data();

    if (!user || user.active == false) {
      await signOut(this.auth);
      throw new Error('Votre compte est désactivé');
    }
    this.currentUser = user;
  }

  async logout() {
    await signOut(this.auth);
    this.currentUser = null;
    this.router.navigate(['/signin']);
  }
}
