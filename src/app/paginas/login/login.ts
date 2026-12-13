import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../servicios/auth';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  email = '';
  password = '';
  readonly error = signal('');
  readonly enviando = signal(false);

  ingresar() {
    this.error.set('');
    this.enviando.set(true);
    this.auth.login(this.email, this.password).subscribe({
      next: respuesta => {
        this.auth.guardar(respuesta);
        this.enviando.set(false);
        void this.router.navigateByUrl('/catalogo');
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(e.error?.error ?? 'No se pudo iniciar sesión. Revisa tus datos o la conexión con la API.');
        this.enviando.set(false);
      },
    });
  }
}
