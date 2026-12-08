import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonIcon,
  IonCard,
  IonCardContent,
  IonChip,
  IonProgressBar,
} from '@ionic/angular';
import { Router } from '@angular/router';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { addIcons } from 'ionicons';
import { arrowBack } from 'ionicons/icons';
import { MatchingService } from '../../services/matching';

@Component({
  selector: 'app-matching',
  templateUrl: './matching.page.html',
  styleUrls: ['./matching.page.scss'],
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent,
    IonChip,
    IonProgressBar,
  ],
})
export class MatchingPage implements OnInit {
  tabMatches = signal<any[]>([]);
  chargement = signal(true);

  private matchingSer = inject(MatchingService);
  private router = inject(Router);

  constructor() {
    addIcons({ arrowBack });
  }

  ngOnInit() {
    onAuthStateChanged(getAuth(), (user) => {
      if (user) {
        this.chargerMatches();
      } else {
        this.router.navigate(['/signin']);
      }
    });
  }

   ionViewWillEnter() {
    if (getAuth().currentUser) {
      this.chargerMatches();
    }
  }

  async chargerMatches() {
    this.chargement.set(true);
    let result = await this.matchingSer.getMatches(getAuth().currentUser!.uid);
    this.tabMatches.set(result);
    this.chargement.set(false);
  }

  retour() {
    this.router.navigate(['/home']);
  }
}
