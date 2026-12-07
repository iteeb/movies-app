// import { Service } from '@angular/core';
// import { getAuth } from 'firebase/auth';
// import { collection, deleteDoc, doc, getDocs, getFirestore, setDoc } from 'firebase/firestore';
// import { Movie } from '../models/movie';

// @Service()
// export class FavoritesService {
//   private db = getFirestore();

//    private getUserId() {
//     return getAuth().currentUser!.uid;
//   }

//    async getFavorites() {
//     const snap = await getDocs(collection(this.db, 'users', this.getUserId(), 'favorites'));
//     return snap.docs.map((doc) => doc.data() as Movie);
//   }

//    async addFavorite(film: Movie) {
//     await setDoc(doc(this.db, 'users', this.getUserId(), 'favorites', film.id), film);
//   }

//    async removeFavorite(filmId: string) {
//     await deleteDoc(doc(this.db, 'users', this.getUserId(), 'favorites', filmId));
//   }
// }
import { Service } from '@angular/core';
import { getAuth } from 'firebase/auth';
import { collection, deleteDoc, doc, getDocs, getFirestore, setDoc } from 'firebase/firestore';
import { Movie } from '../models/movie';

@Service()
export class FavoritesService {
  private db = getFirestore();

  private getUid() {
    return getAuth().currentUser!.uid;
  }

  async getFavorites() {
    const result = await getDocs(collection(this.db, 'users', this.getUid(), 'favorites'));
    return result.docs.map((doc) => doc.data() as Movie);
  }

  async addFavorite(film: Movie) {
    await setDoc(doc(this.db, 'users', this.getUid(), 'favorites', film.id), film);
  }

  async removeFavorite(filmId: string) {
    await deleteDoc(doc(this.db, 'users', this.getUid(), 'favorites', filmId));
  }
}