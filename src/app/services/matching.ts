import { inject, Service } from '@angular/core';
import { FavoritesService } from './favorites';
import { UsersService } from './users';
import { Movie } from '../models/movie';

@Service()
export class MatchingService {
  private favSer = inject(FavoritesService);
  private usersSer = inject(UsersService);

  seuil = 25;  

  private tauxCompatibilite(l1: any[], l2: any[]) {
    let communs = 0;
    for (let movie of l1) {
      if (l2.includes(movie)) {
        communs++;
      }
    }
    let total = l1.length + l2.length - communs;

    if (total == 0) return 0;
    return communs / total;
  }

  calculerScore(mesFavs: Movie[], sesFavs: Movie[]) {
    let mesIds: string[] = [];
    let sesIds: string[] = [];
    for (let film of mesFavs) {
      mesIds.push(film.id);
    }
    for (let film of sesFavs) {
      sesIds.push(film.id);
    }

    let mesGenres: string[] = [];
    let mesActeurs: string[] = [];
    let mesAnnees: number[] = [];

    for (let film of mesFavs) {
      for (let genre of film.genres) {
        if (!mesGenres.includes(genre)) mesGenres.push(genre);
      }
      for (let acteur of film.acteurs) {
        if (!mesActeurs.includes(acteur)) mesActeurs.push(acteur);
      }
      if (!mesAnnees.includes(film.annee)) mesAnnees.push(film.annee);
    }

    let sesGenres: string[] = [];
    let sesActeurs: string[] = [];
    let sesAnnees: number[] = [];

    for (let film of sesFavs) {
      for (let genre of film.genres) {
        if (!sesGenres.includes(genre)) sesGenres.push(genre);
      }
      for (let acteur of film.acteurs) {
        if (!sesActeurs.includes(acteur)) sesActeurs.push(acteur);
      }
      if (!sesAnnees.includes(film.annee)) sesAnnees.push(film.annee);
    }


    let filmsCommuns: Movie[] = [];
    for (let film of mesFavs) {
      if (sesIds.includes(film.id)) filmsCommuns.push(film);
    }


    let score =
      this.tauxCompatibilite(mesIds, sesIds) * 0.25 +
      this.tauxCompatibilite(mesGenres, sesGenres) * 0.25 +
      this.tauxCompatibilite(mesActeurs, sesActeurs) * 0.25 +
      this.tauxCompatibilite(mesAnnees, sesAnnees) * 0.25;

    return {
      score: score * 100,
      filmsCommuns: filmsCommuns,
    };
  }

  async getMatches(monUid: string) {
    let mesFavs = await this.favSer.getFavoritesOf(monUid);
    let users = await this.usersSer.getAllUsers();
    let resultats: any[] = [];


    if (mesFavs.length == 0) return resultats;

    for (let user of users) {
      if (user.uid == monUid || user.role == 'admin' || user.active == false) continue;

      let sesFavs = await this.favSer.getFavoritesOf(user.uid);
      let rslt = this.calculerScore(mesFavs, sesFavs);
      console.log(user.email, rslt.score, rslt.filmsCommuns);

      if (rslt.score >= this.seuil) {
        resultats.push({ user: user, score: rslt.score, filmsCommuns: rslt.filmsCommuns });
      }
    }

    return resultats;
  }
}
