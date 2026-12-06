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
  IonIcon,
  IonGrid,
  IonRow,
  IonCol,
} from '@ionic/angular';
import { Router } from '@angular/router';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { addIcons } from 'ionicons';
import { heart, arrowBack } from 'ionicons/icons';
import { FavoritesService } from '../../services/favorites';
import { Movie } from '../../models/movie';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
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
    IonIcon,
    IonGrid,
    IonRow,
    IonCol,
  ],
})
export class FavoritesPage implements OnInit {
  tabFavoris = signal<Movie[]>([]);
  private favService = inject(FavoritesService);
  private router = inject(Router);

  constructor() {
    addIcons({ heart, arrowBack });
  }

  ngOnInit() {
    onAuthStateChanged(getAuth(), (user) => {
      if (user) {
        this.chargerFavoris();
      } else {
        this.router.navigate(['/signin']);
      }
    });
  }

  async chargerFavoris() {
    let favs = await this.favService.getFavorites();
    this.tabFavoris.set(favs);
  }

  async retirer(film: Movie) {
    await this.favService.removeFavorite(film.id);
    this.tabFavoris.update((liste) => liste.filter((fav) => fav.id != film.id));
  }

  retour() {
    this.router.navigate(['/home']);
  }
}

