import { enviar } from './cliente.js';

export const iniciarSesion = (datos) => enviar('/auth/login', datos);
export const registrarCuenta = (datos) => enviar('/auth/registro', datos);
