import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Producto, ProductoApi } from '../modelos/producto';
import { APP_URL } from '../config';

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

export function aProducto(p: ProductoApi): Producto {
  return {
    id: p.id,
    nombre: p.nombre,
    precio: Number(p.precio),
    stock: p.stock,
    categoria: p.categoria,
    imagen: '',
    descripcion: `Categoría: ${p.categoria}`,
  };
}

export function mensajeError(e: HttpErrorResponse): string {
  if (e.status === 0) return 'No se pudo conectar con la API. Revisa que esté activa.';
  if (e.status === 404) return 'La ruta de productos no existe en la API (404).';
  return `La API respondió con un error (${e.status}).`;
}

// Recupera el carrito anterior cuando la aplicación vuelve a abrirse.
function leerCarrito(): ItemCarrito[] {
  try {
    const guardado: unknown = JSON.parse(localStorage.getItem('carrito') ?? '[]');
    if (!Array.isArray(guardado)) return [];
    return guardado.filter((item): item is ItemCarrito =>
      !!item && typeof item === 'object' &&
      'producto' in item && 'cantidad' in item &&
      typeof item.cantidad === 'number' && item.cantidad > 0
    );
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class Tienda {
  private readonly http = inject(HttpClient);

  readonly productos = signal<Producto[]>([]);
  readonly cargando = signal(false);
  readonly error = signal('');

  readonly items = signal<ItemCarrito[]>(leerCarrito());

  // computed: se recalcula solo cuando cambia items()
  readonly cantidad = computed(() => this.items().reduce((suma, i) => suma + i.cantidad, 0));
  readonly total = computed(() =>
    this.items().reduce((suma, i) => suma + i.cantidad * i.producto.precio, 0));

  constructor() {
    this.cargarProductos();
    effect(() => {
      try {
        localStorage.setItem('carrito', JSON.stringify(this.items()));
      } catch {
        // El carrito sigue funcionando en memoria si el navegador bloquea el almacenamiento.
      }
    });
  }

  cargarProductos() {
    this.cargando.set(true);
    this.error.set('');
    this.http.get<ProductoApi[]>(`${APP_URL}/productos`).subscribe({
      next: lista => {
        this.productos.set(lista.map(aProducto));
        this.cargando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(mensajeError(e));
        this.cargando.set(false);
      },
    });
  }

  buscar(id: number) {
    return this.productos().find(p => p.id === id);
  }

  agregar(p: Producto) {
    if (p.stock <= 0) return;
    this.items.update(lista => {
      const item = lista.find(i => i.producto.id === p.id);
      if (!item) return [...lista, { producto: p, cantidad: 1 }];
      if (item.cantidad >= p.stock) return lista;          // no más que el stock
      return lista.map(i => (i === item ? { ...i, cantidad: i.cantidad + 1 } : i));
    });
  }

  quitar(id: number) {
    this.items.update(lista => lista.filter(i => i.producto.id !== id));
  }

  cambiar(id: number, delta: number) {
    if (delta === 0) return;
    this.items.update(lista =>
      lista
        .map(item => item.producto.id !== id
          ? item
          : { ...item, cantidad: Math.min(item.producto.stock, Math.max(0, item.cantidad + delta)) })
        .filter(item => item.cantidad > 0),
    );
  }

  vaciar() {
    this.items.set([]);
  }
}
