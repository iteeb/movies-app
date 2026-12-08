import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon, IonChip } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBack, heart, heartOutline, star } from 'ionicons/icons';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { MovieService } from '../../services/movies';
import { FavoritesService } from '../../services/favorites';
import { Movie } from '../../models/movie';

@Component({
  selector: 'app-movie-detail',
  templateUrl: './movie-detail.page.html',
  styleUrls: ['./movie-detail.page.scss'],
  imports: [CommonModule, IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon, IonChip],
})
export class MovieDetailPage implements OnInit {
  film = signal<Movie | null>(null);
  isFav = signal(false);

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private movieSer = inject(MovieService);
  private favSer = inject(FavoritesService);

  constructor() {
    addIcons({ heart, heartOutline, arrowBack, star });
  }

  ngOnInit() {
    onAuthStateChanged(getAuth(), (user) => {
      if (user) {
        this.chargerFilm();
      } else {
        this.router.navigate(['/signin']);
      }
    });
  }

  async chargerFilm() {
    let id = this.route.snapshot.paramMap.get('id')!;

    let film = await this.movieSer.getMovieById(id);
    this.film.set(film);

    let favs = await this.favSer.getFavorites();
    let isFav = false;

    for (let fav of favs) {
      if (fav.id == id) {
        isFav = true;
      }
    }

    this.isFav.set(isFav);
  }

  async toggleFavori() {
    let film = this.film()!;
    if (this.isFav()) {
      this.favSer.removeFavorite(film.id);
      this.isFav.set(false);
    } else {
      this.favSer.addFavorite(film);
      this.isFav.set(true);
    }
  }

  retour() {
    this.router.navigate(['/home']);
  }
}
