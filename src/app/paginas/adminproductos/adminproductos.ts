import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Categoria, NuevoProducto, Producto } from '../../modelos/producto';
import { Admin } from '../../servicios/admin';
import { Tienda } from '../../servicios/tienda';

@Component({
  selector: 'app-adminproductos',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './adminproductos.html',
  styleUrl: './adminproductos.css',
})
export class Adminproductos {
  private readonly admin = inject(Admin);
  protected readonly tienda = inject(Tienda);

  nombre = '';
  precio: number | null = null;
  stock: number | null = null;
  categoriaId: number | null = null;

  readonly categorias = signal<Categoria[]>([]);
  readonly editandoId = signal<number | null>(null);
  readonly guardando = signal(false);
  readonly eliminandoId = signal<number | null>(null);
  readonly exito = signal('');
  readonly error = signal('');

  constructor() {
    this.admin.categorias().subscribe({
      next: lista => {
        this.categorias.set(lista);
        const productoId = this.editandoId();
        if (productoId !== null && this.categoriaId === null) {
          const producto = this.tienda.productos().find(item => item.id === productoId);
          this.categoriaId = lista.find(item => item.nombre === producto?.categoria)?.id ?? null;
        }
      },
      error: error => this.mostrarError(error, 'No se pudieron cargar las categorías.'),
    });
  }

  editar(producto: Producto): void {
    this.editandoId.set(producto.id);
    this.nombre = producto.nombre;
    this.precio = producto.precio;
    this.stock = producto.stock;
    this.categoriaId =
      this.categorias().find(categoria => categoria.nombre === producto.categoria)?.id ?? null;
    this.error.set('');
    this.exito.set('');
  }

  cancelar(form?: NgForm): void {
    this.editandoId.set(null);
    this.limpiarFormulario(form);
    this.error.set('');
    this.exito.set('');
  }

  guardar(form: NgForm): void {
    this.error.set('');
    this.exito.set('');

    const nombre = this.nombre.trim();
    if (!form.valid || !nombre || this.precio === null || this.stock === null || this.categoriaId === null) {
      form.control.markAllAsTouched();
      this.error.set('Completa todos los campos con valores válidos.');
      return;
    }

    const datos: NuevoProducto = {
      nombre,
      precio: Number(this.precio),
      stock: Number(this.stock),
      categoria_id: Number(this.categoriaId),
    };

    this.guardando.set(true);
    const id = this.editandoId();
    const peticion = id
      ? this.admin.actualizarProducto(id, datos)
      : this.admin.crearProducto(datos);

    peticion.subscribe({
      next: producto => {
        this.exito.set(id ? `Se actualizó «${producto.nombre}».` : `Se creó «${producto.nombre}».`);
        this.editandoId.set(null);
        this.limpiarFormulario(form);
        this.tienda.cargarProductos();
        this.guardando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.mostrarError(error, 'No se pudo guardar el producto.');
        this.guardando.set(false);
      },
    });
  }

  eliminar(producto: Producto): void {
    if (!confirm(`¿Seguro que quieres desactivar «${producto.nombre}»? Ya no aparecerá en el catálogo.`)) return;
    this.error.set('');
    this.exito.set('');
    this.eliminandoId.set(producto.id);

    this.admin.desactivarProducto(producto.id).subscribe({
      next: () => {
        this.exito.set(`Se eliminó «${producto.nombre}».`);
        if (this.editandoId() === producto.id) this.cancelar();
        this.tienda.cargarProductos();
        this.eliminandoId.set(null);
      },
      error: (error: HttpErrorResponse) => {
        this.mostrarError(error, 'No se pudo eliminar el producto.');
        this.eliminandoId.set(null);
      },
    });
  }

  private limpiarFormulario(form?: NgForm): void {
    this.nombre = '';
    this.precio = null;
    this.stock = null;
    this.categoriaId = null;
    form?.resetForm();
  }

  private mostrarError(error: HttpErrorResponse, mensaje: string): void {
    this.error.set(error.error?.error ?? mensaje);
  }
}
