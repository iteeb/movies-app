export interface Movie {
  id: string;
  titre: string;
  genres: string[];
  acteurs: string[];
  annee: number;
  affiche: string;
  note?: number;
}
