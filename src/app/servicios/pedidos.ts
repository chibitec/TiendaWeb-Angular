import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { APP_URL } from '../config';
import { ItemPedido, PedidoApi, RespuestaQR } from '../modelos/pedido';

@Injectable({ providedIn: 'root' })
export class Pedidos {
  private readonly http = inject(HttpClient);

  crear(items: ItemPedido[]) {
    return this.http.post<PedidoApi>(`${APP_URL}/pedidos`, { items });
  }

  obtener(id: number) {
    return this.http.get<PedidoApi>(`${APP_URL}/pedidos/${id}`);
  }

  qr(id: number) {
    return this.http.get<RespuestaQR>(`${APP_URL}/pedidos/${id}/qr`);
  }
}
