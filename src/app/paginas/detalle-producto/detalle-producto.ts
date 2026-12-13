import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Tienda } from '../../servicios/tienda';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-detalle-producto',
  styleUrl: './detalle-producto.css',
  templateUrl: './detalle-producto.html',
})
export class DetalleProducto {
  private readonly tienda = inject(Tienda);
  private readonly parametros = toSignal(inject(ActivatedRoute).paramMap);

  protected readonly producto = computed(() => {
    const id = this.parametros()?.get('id');
    return id == null ? undefined : this.tienda.buscar(Number(id));
  });
}
