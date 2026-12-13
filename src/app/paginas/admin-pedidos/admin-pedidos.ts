import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { Admin } from '../../servicios/admin';
import { ESTADOS, EstadoPedido, PedidoAdmin } from '../../modelos/pedido';

type FiltroPedidos = 'todos' | EstadoPedido;

@Component({
  selector: 'app-admin-pedidos',
  imports: [CurrencyPipe, DatePipe, TitleCasePipe],
  templateUrl: './admin-pedidos.html',
  styleUrl: './admin-pedidos.css',
})
export class AdminPedidos {
  private readonly admin = inject(Admin);

  protected readonly estados = ESTADOS;
  readonly pedidos = signal<PedidoAdmin[]>([]);
  readonly filtro = signal<FiltroPedidos>('todos');
  readonly error = signal('');
  readonly exito = signal('');
  readonly cargando = signal(false);
  readonly actualizandoId = signal<number | null>(null);

  readonly visibles = computed(() => {
    const filtro = this.filtro();
    return filtro === 'todos'
      ? this.pedidos()
      : this.pedidos().filter(pedido => pedido.estado === filtro);
  });

  readonly conteo = computed(() => {
    const conteo: Record<EstadoPedido, number> = {
      pendiente: 0,
      pagado: 0,
      enviado: 0,
      entregado: 0,
      cancelado: 0,
    };
    for (const pedido of this.pedidos()) conteo[pedido.estado] += 1;
    return conteo;
  });

  readonly vendido = computed(() => this.pedidos()
    .filter(pedido => pedido.estado !== 'cancelado')
    .reduce((suma, pedido) => suma + Number(pedido.total), 0));

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.error.set('');
    this.cargando.set(true);
    this.admin.todosLosPedidos().subscribe({
      next: lista => {
        this.pedidos.set(lista);
        this.cargando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(e.error?.error ?? 'No se pudieron cargar los pedidos.');
        this.cargando.set(false);
      },
    });
  }

  cambiar(pedido: PedidoAdmin, estado: EstadoPedido): void {
    if (pedido.estado === estado || this.actualizandoId() !== null) return;
    this.error.set('');
    this.exito.set('');
    this.actualizandoId.set(pedido.id);

    this.admin.cambiarEstado(pedido.id, estado).subscribe({
      next: actualizado => {
        this.pedidos.update(lista => lista.map(item => item.id === pedido.id
          ? { ...item, estado: actualizado.estado, entregado_en: actualizado.entregado_en }
          : item));
        this.exito.set(`Pedido #${pedido.id}: ${actualizado.estado}.`);
        this.actualizandoId.set(null);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(e.error?.error ?? 'No se pudo cambiar el estado del pedido.');
        this.actualizandoId.set(null);
      },
    });
  }

  seleccionarEstado(event: Event): void {
    const estado = (event.target as HTMLSelectElement).value as EstadoPedido;
    if (ESTADOS.includes(estado)) this.filtro.set(estado);
  }
}
