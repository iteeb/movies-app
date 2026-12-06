import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonChip,
  IonButton,
  IonGrid,
  IonRow,
  IonCol,
  ToastController,
} from '@ionic/angular';
import { Router } from '@angular/router';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { MovieService } from '../services/movies';
import { Movie } from '../models/movie';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { heart, heartOutline, person } from 'ionicons/icons';
import { FavoritesService } from '../services/favorites';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonChip,
    IonButton,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
  ],
})
export class HomePage implements OnInit {
  tabMovies = signal<Movie[]>([]);
  private router = inject(Router);
  private movieSer = inject(MovieService);
  private toastCtrl = inject(ToastController);
  pageTmdb = 1;
  private favSer = inject(FavoritesService);
  favIds = signal<any[]>([]);

  constructor() {
    addIcons({ heart, heartOutline, person });
  }

  ngOnInit() {
    onAuthStateChanged(getAuth(), (user) => {
      if (user) {
        this.chargerFilms();
        this.chargerFavoris();
      } else {
        this.router.navigate(['/signin']);
      }
    });
  }

  async chargerFilms() {
    let films = await this.movieSer.getAllMovies();
    this.tabMovies.set(films);
  }

   
  async importer() { 
    await this.movieSer.importFromTmdb(this.pageTmdb);
    console.log('Import terminé page', this.pageTmdb);
    this.pageTmdb++;
    await this.chargerFilms();
    const toast = await this.toastCtrl.create({
      message: 'Films importés',
      duration: 1000,
      color: 'success',
    });
    await toast.present();
  }

  async chargerFavoris() {
    let favs = await this.favSer.getFavorites();
    this.favIds.set(favs.map((f) => f.id));
  }

  async toggleFavori(film: Movie) {
    if (this.favIds().includes(film.id)) {
      await this.favSer.removeFavorite(film.id);
      this.favIds.update((ids) => ids.filter((id) => id != film.id));
    } else {
      await this.favSer.addFavorite(film);
      this.favIds.update((ids) => [...ids, film.id]);
    }
  }

  allerFavoris() {
    this.router.navigate(['/favorites']);
  }
}
