export async function enviar(ruta, datos, token) {
  const base = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
  if (!base) throw new Error('La API de FarmaCorp todavía no está configurada.');

  const esFormulario = datos instanceof FormData;
  const headers = esFormulario ? {} : { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const respuesta = await fetch(`${base}${ruta}`, {
    method: 'POST',
    headers,
    body: esFormulario ? datos : JSON.stringify(datos),
  });
  const contenido = await respuesta.json().catch(() => null);
  if (!respuesta.ok) throw new Error(contenido?.mensaje || contenido?.message || `La API respondió con error ${respuesta.status}.`);
  return contenido;
}
