// La forma de un producto: los mismos campos que devuelve tu API
export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  categoria: string;
  imagen: string;
  descripcion: string;
}

// Formato que devuelve la API. PostgreSQL puede serializar NUMERIC como texto.
export interface ProductoApi {
  id: number;
  nombre: string;
  precio: number | string;
  stock: number;
  categoria_id?: number;
  categoria: string;
}

// NUEVO · lo que devuelve GET /categorias (para el <select>)
export interface Categoria {
  id: number;
  nombre: string;
}

// NUEVO · lo que ENVIAMOS en POST /productos (igual que en Postman)
export interface NuevoProducto {
  nombre: string;
  precio: number;
  stock: number;
  categoria_id: number;
}