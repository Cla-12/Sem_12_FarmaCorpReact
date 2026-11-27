import { useState } from 'react';

export default function FormularioAcceso({ registro, onEnviar }) {
  const [datos, setDatos] = useState({ nombre: '', correo: '', contrasena: '' });
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  function cambiar(event) {
    const { name, value } = event.target;
    setDatos((actual) => ({ ...actual, [name]: value }));
    setError('');
  }

  async function enviar(event) {
    event.preventDefault();
    if (ocupado) return;
    const nombre = datos.nombre.trim();
    const correo = datos.correo.trim();
    if (registro && (nombre.length < 3 || nombre.length > 120)) {
      setError('El nombre debe tener entre 3 y 120 caracteres.');
      return;
    }
    if (registro && datos.contrasena.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setError('');
    setOcupado(true);
    try {
      const credenciales = { correo, contrasena: datos.contrasena };
      await onEnviar(registro ? { ...credenciales, nombre } : credenciales);
    } catch (problema) {
      setError(problema.message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <form className="activo" onSubmit={enviar}>
      {registro && <>
        <label htmlFor="nombre">Nombre completo</label>
        <input id="nombre" name="nombre" autoComplete="name" value={datos.nombre} onChange={cambiar} required />
      </>}
      <label htmlFor="correo">Correo electrónico</label>
      <input id="correo" name="correo" type="email" autoComplete="email" value={datos.correo} onChange={cambiar} required />
      <label htmlFor="contrasena">Contraseña</label>
      <input id="contrasena" name="contrasena" type="password" autoComplete={registro ? 'new-password' : 'current-password'}
        value={datos.contrasena} onChange={cambiar} required />
      {error && <p role="alert">{error}</p>}
      <button type="submit" className="btn-submit" disabled={ocupado}>
        {ocupado ? 'Procesando…' : registro ? 'Registrarse' : 'Entrar'}
      </button>
    </form>
  );
}
