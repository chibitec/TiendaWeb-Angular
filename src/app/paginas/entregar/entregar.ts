import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Admin } from '../../servicios/admin';
import { PedidoVerificado } from '../../modelos/pedido';

const ENTREGABLES: readonly string[] = ['pendiente', 'pagado', 'enviado'];

@Component({
  imports: [FormsModule, CurrencyPipe, DatePipe, TitleCasePipe],
  selector: 'app-entregar',
  styleUrl: './entregar.css',
  templateUrl: './entregar.html',
})
export class Entregar {
  private readonly admin = inject(Admin);

  texto = '';
  readonly codigo = signal('');
  readonly pedido = signal<PedidoVerificado | null>(null);
  readonly error = signal('');
  readonly exito = signal('');
  readonly buscando = signal(false);
  readonly entregando = signal(false);

  static extraerCodigo(texto: string): string {
    const sinQuery = texto.trim().replace(/[?#].*$/, '');
    return sinQuery.split('/').filter(Boolean).pop() ?? '';
  }

  puedeEntregar(pedido: PedidoVerificado): boolean {
    return ENTREGABLES.includes(pedido.estado);
  }

  buscar(): void {
    if (this.buscando()) return;
    this.error.set('');
    this.exito.set('');
    this.pedido.set(null);

    const codigo = Entregar.extraerCodigo(this.texto);
    this.codigo.set(codigo);
    if (!codigo) {
      this.error.set('Pega el código o la URL del QR del pedido.');
      return;
    }

    this.buscando.set(true);
    this.admin.verificar(codigo).subscribe({
      next: pedido => {
        this.pedido.set(pedido);
        this.buscando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(e.error?.error ?? 'No se pudo consultar el pedido. Revisa el código y la conexión.');
        this.buscando.set(false);
      },
    });
  }

  entregar(): void {
    const pedido = this.pedido();
    const codigo = this.codigo();
    if (!pedido || !codigo || !this.puedeEntregar(pedido) || this.entregando()) return;

    this.error.set('');
    this.exito.set('');
    this.entregando.set(true);
    this.admin.entregar(codigo).subscribe({
      next: respuesta => {
        this.exito.set(`${respuesta.mensaje} (#${respuesta.pedido.id})`);
        this.pedido.update(actual => actual
          ? { ...actual, estado: 'entregado', entregado_en: respuesta.pedido.entregado_en }
          : actual);
        this.entregando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(e.error?.error ?? 'No se pudo entregar el pedido.');
        this.entregando.set(false);
      },
    });
  }
}
