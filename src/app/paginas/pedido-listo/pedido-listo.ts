import { Component, OnInit, inject, input, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Pedidos } from '../../servicios/pedidos';
import { PedidoApi, RespuestaQR } from '../../modelos/pedido';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-pedido-listo',
  styleUrl: './pedido-listo.css',
  templateUrl: './pedido-listo.html',
})
export class PedidoListo implements OnInit {
  private pedidos = inject(Pedidos);

  id = input.required<string>();            // viene de la URL /pedido/:id

  readonly pedido = signal<PedidoApi | null>(null);
  readonly qr = signal<RespuestaQR | null>(null);
  readonly error = signal('');
  readonly cargando = signal(true);

  // En el constructor id() todavía no tiene valor; en ngOnInit sí
  ngOnInit() {
    const id = Number(this.id());
    if (!Number.isInteger(id) || id < 1) {
      this.error.set('El número de pedido no es válido.');
      this.cargando.set(false);
      return;
    }

    this.pedidos.obtener(id).subscribe({
      next: datos => {
        this.pedido.set(datos);
        this.cargando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(e.error?.error ?? 'No se pudo cargar el pedido.');
        this.cargando.set(false);
      },
    });

    this.pedidos.qr(id).subscribe({
      next: datos => this.qr.set(datos),
      error: (e: HttpErrorResponse) =>
        this.error.set(e.error?.error ?? 'No se pudo generar el código QR.'),
    });
  }
}
