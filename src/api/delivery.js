import { enviar } from './cliente.js';

export const registrarPedido = (datos, token) => enviar('/pedidos', datos, token);
