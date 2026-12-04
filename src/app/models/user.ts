export interface User {
  uid: string;
  nom: string;
  prenom: string;
  age: number;
  photo: string;
  email: string;
  role: 'user' | 'admin';
  active: boolean;
}
