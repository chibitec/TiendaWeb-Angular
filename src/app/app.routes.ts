import { Routes } from '@angular/router';
import { adminGuard, sesionGuard } from './guards/auth-guards';
import { Adminproductos } from './paginas/adminproductos/adminproductos';
import { AdminPedidos } from './paginas/admin-pedidos/admin-pedidos';
import { Carrito } from './paginas/carrito/carrito';
import { Catalogo } from './paginas/catalogo/catalogo';
import { DetalleProducto } from './paginas/detalle-producto/detalle-producto';
import { Inicio } from './paginas/inicio/inicio';
import { Login } from './paginas/login/login';
import { MiCuenta } from './paginas/mi-cuenta/mi-cuenta';
import { NoEncontrado } from './paginas/no-encontrado/no-encontrado';
import { Pagos } from './paginas/pagos/pagos';
import { PedidoListo } from './paginas/pedido-listo/pedido-listo';
import { Entregar } from './paginas/entregar/entregar';

export const routes: Routes = [
  { path: '', component: Inicio, title: 'Mi tienda' },
  { path: 'catalogo', component: Catalogo, title: 'Catálogo · Mi tienda' },
  { path: 'producto/:id', component: DetalleProducto, title: 'Producto · Mi tienda' },
  { path: 'carrito', component: Carrito, title: 'Carrito · Mi tienda' },
  { path: 'pagos', component: Pagos, title: 'Pagos · Mi tienda' },
  {
    path: 'pedido/:id',
    component: PedidoListo,
    canActivate: [sesionGuard],
    title: 'Pedido · Mi tienda',
  },
  { path: 'login', component: Login, title: 'Iniciar sesión · Mi tienda' },
  { path: 'micuenta', component: MiCuenta, title: 'Mi cuenta · Mi tienda' },
  {
    path: 'admin',
    component: Adminproductos,
    canActivate: [adminGuard],
    title: 'Admin · Mi tienda',
  },
  {
    path: 'adminproductos',
    component: Adminproductos,
    canActivate: [adminGuard],
    title: 'Administrar productos · Mi tienda',
  },
  {
    path: 'adminpedidos',
    component: AdminPedidos,
    canActivate: [adminGuard],
    title: 'Administrar pedidos · Mi tienda',
  },
  {
    path: 'entregar',
    component: Entregar,
    canActivate: [adminGuard],
    title: 'Entregar pedido · Mi tienda',
  },
  { path: '**', component: NoEncontrado, title: 'No encontrado' },
];
