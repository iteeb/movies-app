import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonInput, IonButton, IonIcon, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { film, mail, lockClosed, logIn } from 'ionicons/icons';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-sign-in',
  templateUrl: './sign-in.page.html',
  styleUrls: ['./sign-in.page.scss'],
  imports: [IonContent, CommonModule, FormsModule, ReactiveFormsModule, RouterLink, IonInput, IonButton, IonIcon],
})
export class SignInPage implements OnInit {
  signinForm: FormGroup = new FormGroup({
    email: new FormControl(null, [Validators.required, Validators.email]),
    password: new FormControl(null, [Validators.required]),
  });

  private authSer = inject(Auth);
  private toastCtrl = inject(ToastController);
  private router = inject(Router);

  constructor() {
    addIcons({ film, mail, lockClosed, logIn });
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
    let form = this.signinForm.value;
    this.authSer
      .signin(form.email, form.password)
      .then((compteActif) => {
        if (compteActif == true) {
          this.presentToast('Connexion réussie', 'success');
          this.router.navigate(['/home']);
        } else {
          this.presentToast('Votre compte est désactivé', 'danger');
        }
      })
      .catch(() => {
        this.presentToast('Email ou mot de passe incorrect', 'danger');
      });
  }

  ngOnInit() {}
}
