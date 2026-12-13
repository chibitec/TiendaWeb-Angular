// Datos enviados al crear un pedido. El backend calcula los precios y el total.
export interface ItemPedido {
  producto_id: number;
  cantidad: number;
}

// Línea que devuelve la API en el detalle del pedido.
export interface LineaPedido {
  producto_id: number;
  producto: string;
  cantidad: number;
  precio_unitario: number | string;
  subtotal: number | string;
}

// Respuesta de POST /pedidos y GET /pedidos/:id.
export interface PedidoApi {
  id: number;
  cliente_id?: number;
  fecha: string;
  estado: string;
  total: number | string;
  codigo?: string;
  entregado_en?: string | null;
  cliente?: string;
  detalle?: LineaPedido[];
}

// Respuesta JSON de GET /pedidos/:id/qr.
export interface RespuestaQR {
  pedido_id: number;
  estado: string;
  contenido: string;
  qr: string;
}

// ===== NUEVO 09-12: panel del administrador =====

// Los mismos estados que valida Tienda-Api, en el orden en que avanza un pedido
export const ESTADOS = ['pendiente', 'pagado', 'enviado', 'entregado', 'cancelado'] as const;
export type EstadoPedido = (typeof ESTADOS)[number];

// GET /pedidos/admin/todos -> cada pedido trae el nombre del cliente (JOIN con clientes)
export interface PedidoAdmin {
  id: number;
  fecha: string;
  estado: EstadoPedido;
  total: number | string;
  entregado_en: string | null;
  cliente: string;
}

// Campos que devuelve PATCH /pedidos/:id/estado.
export interface PedidoEstadoActualizado {
  id: number;
  estado: EstadoPedido;
  entregado_en: string | null;
}

// GET /pedidos/verificar/:codigo -> lo que ve quien escanea el QR
export interface PedidoVerificado extends PedidoAdmin {
  detalle: LineaPedido[];
}

// PATCH /pedidos/verificar/:codigo/entregar -> 200
export interface RespuestaEntrega {
  mensaje: string;
  pedido: { id: number; estado: string; total: string; entregado_en: string };
}
