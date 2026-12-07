import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonInput,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonAvatar,
  ToastController,
} from '@ionic/angular';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { addIcons } from 'ionicons';
import { arrowBack, add, cloudDownload, ban, checkmarkCircle } from 'ionicons/icons';
import { MovieService } from '../../services/movies';
import { UsersService } from '../../services/users';
import { Movie } from '../../models/movie';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonInput,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonAvatar,
  ],
})
export class AdminPage implements OnInit {
  addMovieForm: FormGroup = new FormGroup({
    titre: new FormControl(null, [Validators.required]),
    genres: new FormControl(null, [Validators.required]),
    acteurs: new FormControl(null, [Validators.required]),
    annee: new FormControl(null, [Validators.required, Validators.min(1900)]),
    affiche: new FormControl(null),
  });

  tabUsers = signal<any[]>([]);
  pageTmdb = 1;

  private movieSer = inject(MovieService);
  private usersSer = inject(UsersService);
  private toastCtrl = inject(ToastController);
  private router = inject(Router);

  constructor() {
    addIcons({ arrowBack, add, cloudDownload, ban, checkmarkCircle });
  }

  ngOnInit() {
    onAuthStateChanged(getAuth(), (user) => {
      if (!user) {
        this.router.navigate(['/signin']);
        return;
      }

      this.usersSer.getUserById(user.uid).then((user) => {
        if (user && user.role == 'admin') {
          this.chargerUsers();
        } else {
          this.router.navigate(['/home']);
        }
      });
    });
  }

  async presentToast(msg: any, cl: any) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 1500,
      position: 'bottom',
      color: cl,
    });
    await toast.present();
  }


  submitHandler() {
    let form = this.addMovieForm.value;

    const film: Movie = {
      id: '',
      titre: form.titre,
      genres: form.genres.split(',').map((g: string) => g.trim()),
      acteurs: form.acteurs.split(',').map((a: string) => a.trim()),
      annee: Number(form.annee),
      affiche: form.affiche ? form.affiche : '',
    };

    this.movieSer
      .addMovie(film)
      .then(() => {
        this.presentToast('Film ajouté', 'success');
        this.addMovieForm.reset();
      })
      .catch(() => {
        this.presentToast("Erreur lors de l'ajout", 'danger');
      });
  }

  importer() {
    this.presentToast('Import en cours...', 'medium');
    this.movieSer.importFromTmdb(this.pageTmdb).then(() => {
      this.pageTmdb++;
      this.presentToast('Films importés', 'success');
    });
  }

 
  async chargerUsers() {
    let users = await this.usersSer.getAllUsers();
    this.tabUsers.set(users.filter((user) => user.role != 'admin'));
  }

  changerEtat(user: any) {
    this.usersSer.setActive(user.uid, !user.active).then(() => {
      this.chargerUsers();
      this.presentToast(user.active ? 'Utilisateur désactivé' : 'Utilisateur activé', 'success');
    });
  }

  retour() {
    this.router.navigate(['/home']);
  }
}
