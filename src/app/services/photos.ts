import { Service } from '@angular/core';
import { Camera } from '@capacitor/camera';

@Service()
export class Photos {
   async prendrePhoto() {
    let photo = await Camera.takePhoto({
      quality: 80,
    });
    return this.versBase64(photo.webPath);
  }

   async selectionnerPhoto() {
    let photos = await Camera.chooseFromGallery({
      allowMultipleSelection: false,
      limit: 1,
    });
    return this.versBase64(photos.results[0].webPath);
  }

  // Transformer la photo en petit texte base64 
  async versBase64(url: any) {
    const response = await fetch(url);
    const blob = await response.blob();
    const image = await createImageBitmap(blob);

    // calculer la nouvelle taille (max 300px)
    const ratio = Math.min(1, 300 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = image.width * ratio;
    canvas.height = image.height * ratio;

    // dessiner l'image dans le canvas
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);

    // retourner l'image en texte
    return canvas.toDataURL('image/jpeg', 0.7);
  }
}
