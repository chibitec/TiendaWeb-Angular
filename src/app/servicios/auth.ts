import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_URL } from '../config';
import { Perfil, RespuestaLogin } from '../modelos/auth';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);

  readonly token = signal<string | null>(localStorage.getItem('token'));
  readonly nombre = signal<string | null>(localStorage.getItem('nombre'));
  readonly rol = signal<string | null>(localStorage.getItem('rol'));
  readonly esAdmin = computed(() => this.token() !== null && this.rol() === 'admin');

  login(email: string, password: string) {
    return this.http.post<RespuestaLogin>(`${APP_URL}/auth/login`, { email, password });
  }

  perfil() {
    const token = this.token();
    return this.http.get<Perfil>(`${APP_URL}/auth/perfil`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }

  guardar(respuesta: RespuestaLogin): void {
    const { token, cliente } = respuesta;

    localStorage.setItem('token', token);
    localStorage.setItem('nombre', cliente.nombre);
    localStorage.setItem('rol', cliente.rol);

    this.token.set(token);
    this.nombre.set(cliente.nombre);
    this.rol.set(cliente.rol);
  }

  salir(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('nombre');
    localStorage.removeItem('rol');

    this.token.set(null);
    this.nombre.set(null);
    this.rol.set(null);
  }
}
