const clave = 'farmacorp.sesion';

export function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem(clave));
  } catch {
    return null;
  }
}

export function guardarSesion(sesion) {
  sessionStorage.setItem(clave, JSON.stringify(sesion));
}

export function cerrarSesion() {
  sessionStorage.removeItem(clave);
}
