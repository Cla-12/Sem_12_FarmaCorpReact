import { useEffect, useState } from 'react';
import { productos } from '../data/productos.js';

const clave = 'farmacorp-carrito-react';

function leerCarrito() {
  try {
    const datos = JSON.parse(localStorage.getItem(clave));
    return Object.fromEntries(productos
      .filter(({ id, disponible }) => disponible && Number.isInteger(datos?.[id]) && datos[id] > 0 && datos[id] <= 99)
      .map(({ id }) => [id, datos[id]]));
  } catch {
    return {};
  }
}

export function useCarrito() {
  const [cantidades, setCantidades] = useState(leerCarrito);
  useEffect(() => {
    try { localStorage.setItem(clave, JSON.stringify(cantidades)); } catch { /* La sesión mantiene el carrito. */ }
  }, [cantidades]);

  function cambiar(id, diferencia) {
    setCantidades(actual => {
      const siguiente = { ...actual };
      const cantidad = Math.min(99, (actual[id] ?? 0) + diferencia);
      if (cantidad > 0) siguiente[id] = cantidad;
      else delete siguiente[id];
      return siguiente;
    });
  }

  const lineas = productos.filter(({ id }) => cantidades[id])
    .map(producto => ({ ...producto, cantidad: cantidades[producto.id] }));
  return {
    lineas,
    total: lineas.reduce((total, item) => total + item.precio * item.cantidad, 0),
    unidades: lineas.reduce((total, item) => total + item.cantidad, 0),
    agregar: id => cambiar(id, 1),
    quitar: id => cambiar(id, -1),
    vaciar: () => setCantidades({}),
  };
}
