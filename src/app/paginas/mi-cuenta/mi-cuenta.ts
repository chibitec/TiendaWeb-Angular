import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Perfil } from '../../modelos/auth';
import { Auth } from '../../servicios/auth';

@Component({
  selector: 'app-mi-cuenta',
  templateUrl: './mi-cuenta.html',
  styleUrl: './mi-cuenta.css',
})
export class MiCuenta {
  private readonly auth = inject(Auth);

  readonly perfil = signal<Perfil | null>(null);
  readonly error = signal('');

  constructor() {
    this.auth.perfil().subscribe({
      next: datos => this.perfil.set(datos),
      error: (error: HttpErrorResponse) =>
        this.error.set(error.error?.error ?? 'No hay conexión con la API'),
    });
  }
}
