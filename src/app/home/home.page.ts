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
import { UsersService } from '../services/users';
import { settings } from 'ionicons/icons';
import { Auth } from '../services/auth';
import { logOut } from 'ionicons/icons';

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
  private usersSer = inject(UsersService);
  private authSer = inject(Auth);
  isAdmin = signal(false);

  constructor() {
    addIcons({ heart, heartOutline, person, settings, logOut });
  }

  ngOnInit() {
    onAuthStateChanged(getAuth(), (user) => {
      if (user) {
        this.usersSer.getUserById(user.uid).then((user) => {
          this.isAdmin.set(user && user.role == 'admin');
        });
        this.chargerFilms();
        this.chargerFavoris();
      } else {
        this.router.navigate(['/signin']);
      }
    });
  }

  ionViewWillEnter() {
    if (getAuth().currentUser) {
      this.chargerFavoris();
      this.chargerFilms();
    }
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

  toggleFavori(film: Movie) {
    let i = this.favIds().indexOf(film.id);

    if (i != -1) {
      this.favSer.removeFavorite(film.id);
      this.favIds().splice(i, 1);
    } else {
      this.favSer.addFavorite(film);
      this.favIds().push(film.id);
    }
  }

  allerFavoris() {
    this.router.navigate(['/favorites']);
  }

  allerAdmin() {
    this.router.navigate(['/admin']);
  }

  logout() {
    this.authSer.logout().then(() => {
      this.router.navigate(['/signin']);
    });
  }

  voirDetail(id: string) {
    this.router.navigate(['/movie-detail', id]);
  }

  voirMatching() {
    this.router.navigate(['/matching']);
  }
}


