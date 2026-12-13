import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { APP_URL } from '../config';
import { PedidoAdmin, PedidoEstadoActualizado, PedidoVerificado, RespuestaEntrega } from '../modelos/pedido';
import { Categoria, NuevoProducto, ProductoApi } from '../modelos/producto';

@Injectable({ providedIn: 'root' })
export class Admin {
  private readonly http = inject(HttpClient);

  categorias() {
    return this.http.get<Categoria[]>(`${APP_URL}/categorias`);
  }

  crearProducto(datos: NuevoProducto) {
    return this.http.post<ProductoApi>(`${APP_URL}/productos`, datos);
  }

  actualizarProducto(id: number, datos: NuevoProducto) {
    return this.http.put<ProductoApi>(`${APP_URL}/productos/${id}`, datos);
  }

  desactivarProducto(id: number) {
    return this.http.delete<void>(`${APP_URL}/productos/${id}`);
  }

  todosLosPedidos() {
    return this.http.get<PedidoAdmin[]>(`${APP_URL}/pedidos/admin/todos`);
  }

  cambiarEstado(id: number, estado: string) {
    return this.http.patch<PedidoEstadoActualizado>(`${APP_URL}/pedidos/${id}/estado`, { estado });
  }

  verificar(codigo: string) {
    return this.http.get<PedidoVerificado>(`${APP_URL}/pedidos/verificar/${encodeURIComponent(codigo)}`);
  }

  entregar(codigo: string) {
    return this.http.patch<RespuestaEntrega>(
      `${APP_URL}/pedidos/verificar/${encodeURIComponent(codigo)}/entregar`,
      {},
    );
  }
}
