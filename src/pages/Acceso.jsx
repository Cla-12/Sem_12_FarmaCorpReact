import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormularioAcceso from '../components/FormularioAcceso.jsx';
import { iniciarSesion, registrarCuenta } from '../api/auth.js';
import { modoDemo, rolesDemo } from '../api/demo.js';
import { guardarSesion } from '../utils/sesion.js';

export default function Acceso() {
  const [registro, setRegistro] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const navegar = useNavigate();

  async function autenticar(datos) {
    const rolDemo = Object.keys(rolesDemo).find(rol => datos.correo.toLowerCase() === `${rol}@demo.test`);
    if (modoDemo) {
      if (!rolDemo || datos.contrasena !== 'farma-demo') throw new Error('Usa una de las cuentas de demostración.');
      guardarSesion({ usuario: { rol: rolDemo, nombre: 'Cuenta de demostración' }, demo: true });
      navegar(rolesDemo[rolDemo]);
      return;
    }
    const sesion = await iniciarSesion(datos);
    if (!sesion?.token || !sesion?.usuario?.rol) throw new Error('La API devolvió una sesión incompleta.');
    guardarSesion(sesion);
    navegar(rolesDemo[sesion.usuario.rol] ?? '/');
  }

  async function registrar(datos) {
    if (modoDemo) throw new Error('El registro de cuentas requiere configurar la API.');
    await registrarCuenta(datos);
    setRegistro(false);
    setMensaje('Cuenta registrada. Ya puedes iniciar sesión.');
  }

  return (
    <main className="login-card">
      <div className="logo-container"><div className="logo-icon" aria-hidden="true">+</div></div>
      <h2>FarmaSalud Perú</h2>
      <p className="subtitle">Portal de Atención y Servicios</p>
      <div className="tabs">
        <button type="button" className={!registro ? 'activo' : ''} aria-pressed={!registro}
          onClick={() => { setRegistro(false); setMensaje(''); }}>Iniciar Sesión</button>
        <button type="button" className={registro ? 'activo' : ''} aria-pressed={registro}
          onClick={() => { setRegistro(true); setMensaje(''); }}>Crear Cuenta</button>
      </div>
      {mensaje && <p role="status">{mensaje}</p>}
      <FormularioAcceso key={String(registro)} registro={registro} onEnviar={registro ? registrar : autenticar} />
      {modoDemo && <details className="demo-cuentas">
        <summary>Cuentas de demostración</summary>
        <ul>{Object.keys(rolesDemo).map(rol => <li key={rol}>{rol}@demo.test</li>)}</ul>
        <p>Contraseña de prueba: <code>farma-demo</code></p>
      </details>}
      <Link to="/" className="volver-link">← Volver al Portal Principal</Link>
    </main>
  );
}
