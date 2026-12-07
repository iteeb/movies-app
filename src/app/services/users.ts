import { Service } from '@angular/core';
import { collection, doc, getDoc, getDocs, getFirestore, updateDoc } from 'firebase/firestore';

@Service()
export class UsersService {
  private db = getFirestore();

  async getUserById(uid: string) {
    const result = await getDoc(doc(this.db, 'users', uid));
    return result.data() as any;
  }

  async getAllUsers() {
    return (await getDocs(collection(this.db, 'users'))).docs.map((doc) => doc.data() as any);
  }

  async setActive(uid: string, active: boolean) {
    await updateDoc(doc(this.db, 'users', uid), { active: active });
  }
}
