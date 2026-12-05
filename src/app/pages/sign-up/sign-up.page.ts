import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { ToastController } from '@ionic/angular';
import { camera, image, person, mail, lockClosed, calendar, film, personAdd } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { Photos } from '../../services/photos';
import { Auth } from '../../services/auth';
import { IonContent, IonInput, IonButton, ActionSheetController, IonIcon } from '@ionic/angular';

@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.page.html',
  styleUrls: ['./sign-up.page.scss'],
  imports: [IonContent, CommonModule, FormsModule, ReactiveFormsModule, IonInput, IonButton, IonIcon],
})
export class SignUpPage implements OnInit {
  signUpForm: FormGroup = new FormGroup({
    nom: new FormControl(null, [Validators.required]),
    prenom: new FormControl(null, [Validators.required]),
    age: new FormControl(null, [Validators.required, Validators.min(10)]),
    email: new FormControl(null, [Validators.required, Validators.email]),
    password: new FormControl(null, [Validators.required, Validators.minLength(6)]),
  });

  photo = signal<any>('');

  private photoSer = inject(Photos);
  private authSer = inject(Auth);
  private toastCtrl = inject(ToastController);
  private actionSheetCtrl = inject(ActionSheetController);
  private router = inject(Router);

  async presentActionSheet() {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Ajouter une photo',
      buttons: [
        {
          text: 'Prendre une photo',
          icon: 'camera',
          handler: async () => {
            let result = await this.photoSer.prendrePhoto();
            this.photo.set(result);
          },
        },
        {
          text: 'Choisir depuis la galerie',
          icon: 'image',
          handler: async () => {
            let result = await this.photoSer.selectionnerPhoto();
            this.photo.set(result);
          },
        },
      ],
    });

    await actionSheet.present();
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

  constructor() {
    addIcons({ camera, image, person, mail, lockClosed, calendar, film, personAdd });
  }

  submitHandler() {
    if (this.photo() == '') {
      this.presentToast('La photo est obligatoire', 'danger');
      return;
    }

    let form = this.signUpForm.value;
    this.authSer.signUp(form.nom, form.prenom, form.age, form.email, form.password, this.photo())
      .then(() => {
        this.presentToast('Inscription réussie', 'success');
        this.router.navigate(['/home']);
      })
      .catch(() => {
        this.presentToast('Erreur : email déjà utilisé ou invalide', 'danger');
      });
  }

  ngOnInit() {}
}
