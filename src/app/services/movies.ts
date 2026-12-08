import { Service } from '@angular/core';
import { collection, doc, getDocs, getDoc, getFirestore, setDoc } from 'firebase/firestore';
import { Movie } from '../models/movie';
import { environment } from '../../environments/environment';

@Service()
export class MovieService {
  private db = getFirestore();
  private apiKey = environment.tmdbApiKey;

  async getAllMovies() {
    const result = await getDocs(collection(this.db, 'movies'));
    return result.docs.map((doc) => doc.data() as Movie);
  }

  async addMovie(movie: Movie) {
    if (!movie.id) {
      movie.id = doc(collection(this.db, 'movies')).id;
    }
    await setDoc(doc(this.db, 'movies', movie.id), movie);
  }

  async importFromTmdb(page: number = 1) {
    const resp = await fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${this.apiKey}&page=${page}`);
    const data = await resp.json();

    for (const movie of data.results) {
      const rslt = await fetch(
        `https://api.themoviedb.org/3/movie/${movie.id}?api_key=${this.apiKey}&append_to_response=credits`,
      );
      const doc = await rslt.json();

      const film: Movie = {
        id: String(doc.id),
        titre: doc.title,
        genres: doc.genres.map((g: any) => g.name),
        acteurs: doc.credits.cast.slice(0, 5).map((a: any) => a.name),
        annee: doc.release_date ? Number(doc.release_date.substring(0, 4)) : 0,
        affiche: doc.poster_path ? 'https://image.tmdb.org/t/p/w500' + doc.poster_path : '',
        note: doc.vote_average,
      };

      await this.addMovie(film);
    }
  }

  async getMovieById(id: string) {
    const result = await getDoc(doc(this.db, 'movies', id));
    return result.data() as Movie;
  }
}
