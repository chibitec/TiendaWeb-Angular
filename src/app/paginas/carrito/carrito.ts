import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../servicios/auth';
import { Pedidos } from '../../servicios/pedidos';
import { Tienda } from '../../servicios/tienda';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-carrito',
  styleUrl: './carrito.css',
  templateUrl: './carrito.html',
})
export class Carrito {
  protected readonly tienda = inject(Tienda);
  protected readonly auth = inject(Auth);
  private readonly pedidos = inject(Pedidos);
  private readonly router = inject(Router);

  readonly enviando = signal(false);
  readonly error = signal('');

  confirmar(): void {
    if (this.enviando()) return;
    if (!this.auth.token()) {
      void this.router.navigate(['/login']);
      return;
    }

    const carrito = this.tienda.items();
    if (carrito.length === 0) {
      this.error.set('Agrega al menos un producto antes de confirmar el pedido.');
      return;
    }

    this.error.set('');
    this.enviando.set(true);
    const items = carrito.map(item => ({
      producto_id: item.producto.id,
      cantidad: item.cantidad,
    }));

    this.pedidos.crear(items).subscribe({
      next: pedido => {
        this.tienda.vaciar();
        this.enviando.set(false);
        void this.router.navigate(['/pedido', pedido.id]);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(e.error?.error ?? 'No se pudo crear el pedido. Revisa la conexión e inténtalo de nuevo.');
        this.enviando.set(false);
      },
    });
  }
}
