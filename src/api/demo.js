import { calcularMontoServicio } from '../utils/tarifario.js';

export const modoDemo = import.meta.env.VITE_MODO_DEMO !== "false";
const clave = 'farmacorp.pedidos.demo';

export const rolesDemo = {
  cliente: '/registro',
  empleado: '/panel',
  administrador: '/panel',
  cajero: '/caja',
};

export function leerPedidos() {
  return JSON.parse(localStorage.getItem(clave) ?? '[]');
}

export function guardarPedido(datos, anterior) {
  const requiere_frio = datos.requiere_frio === 'on';
  const pedido = {
    estado: 'registrado',
    ...anterior,
    ...datos,
    codigo: anterior?.codigo ?? ('DEMO-' + crypto.randomUUID().slice(0, 8).toUpperCase()),
    requiere_frio,
    monto: calcularMontoServicio(datos),
  };
  if (anterior?.pago) {
    pedido.requiere_frio = anterior.requiere_frio;
    pedido.monto = anterior.monto;
  }
  const pedidos = leerPedidos();
  const lista = anterior ? pedidos.map(item => item.codigo === anterior.codigo ? pedido : item) : [...pedidos, pedido];
  localStorage.setItem(clave, JSON.stringify(lista));
  return pedido;
}

export function cobrarPedido(pedido, metodo) {
  const actual = leerPedidos().find(item => item.codigo === pedido.codigo);
  if (!actual || actual.pago || actual.estado === 'rechazado') {
    throw new Error('El pedido ya fue pagado o no está disponible.');
  }
  return guardarPedido({
    requiere_frio: actual.requiere_frio ? 'on' : '',
    pago: { metodo, fecha: new Date().toISOString() },
  }, actual);
}

export function eliminarPedido(pedido) {
  const pedidos = leerPedidos();
  if (pedidos.some(item => item.codigo === pedido.codigo && item.pago)) {
    throw new Error('El pedido tiene un pago registrado.');
  }
  localStorage.setItem(clave, JSON.stringify(pedidos.filter(item => item.codigo !== pedido.codigo)));
}
