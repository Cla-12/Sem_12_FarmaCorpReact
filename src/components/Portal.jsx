import { Fragment, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Carrito from './Carrito.jsx';
import { cerrarSesion, leerSesion } from '../utils/sesion.js';

const enlaces = [
  ['/', 'Inicio'],
  ['/catalogo', 'Catálogo'],
  ['/registro', 'Delivery'],
  ['/alerta', 'Alerta'],
  ['/ubicacion', 'Ubicación'],
];

export default function Portal({ children, carrito }) {
  const [sesion, setSesion] = useState(leerSesion);
  function salir() {
    cerrarSesion();
    setSesion(null);
  }

  return (
    <>
      <header className="farmacia-header">
        <Link to="/" className="logo">
          <img src="/img/cruz-logo.jpg" alt="" className="cruz-img" width={38} height={38} />
          <span>FarmaSalud Perú</span>
        </Link>
        <nav aria-label="Menú principal">
          <ul>
            {enlaces.map(([ruta, nombre]) => <li key={ruta}><NavLink to={ruta} end>{nombre}</NavLink></li>)}

            {sesion?.usuario?.rol === 'cliente' && <li><NavLink to="/consulta">Mis pedidos</NavLink></li>}
            {['administrador', 'empleado'].includes(sesion?.usuario?.rol) && <li><NavLink to="/panel">Panel</NavLink></li>}
            {sesion?.usuario?.rol === 'cajero' && <li><NavLink to="/caja">Caja</NavLink></li>}
          </ul>
        </nav>
        <div className="farmacia-cuenta">
          {sesion ? (
            <button type="button" className="btn-login-header" onClick={salir}>Cerrar sesión</button>
          ) : (
            <Link to="/login" className="btn-login-header">Iniciar sesión</Link>
          )}
          <Carrito carrito={carrito} />
        </div>
      </header>
      <main className="main-container ancho">
        <Fragment key={sesion ? "sesion" : "visitante"}>{children}</Fragment>
      </main>
      <footer className="farmacia-footer"><p>© 2026 FarmaSalud Perú - Portal Informativo de Orientación Farmacéutica.</p></footer>
    </>
  );
}
