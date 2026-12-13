import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Tienda } from '../../servicios/tienda';
import { Auth } from '../../servicios/auth';

@Component({
  selector: 'app-encabezado',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './encabezado.html',
  styleUrl: './encabezado.css',
})
export class Encabezado {
  protected tienda = inject(Tienda);
  protected auth = inject(Auth);

  salir() {
    this.auth.salir();
  }
}
