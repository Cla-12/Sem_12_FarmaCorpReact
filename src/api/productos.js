export async function consultarProductos(signal) {
  const base = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
  const respuesta = await fetch(`${base}/productos`, { signal });
  if (!respuesta.ok) throw new Error('No se pudo cargar el catálogo.');
  const { productos } = await respuesta.json();
  return productos;
}
