import { useLayoutEffect } from 'react';
import { Link, Route, Routes, matchPath, useLocation } from 'react-router-dom';
import GestionPedidos from './pages/GestionPedidos.jsx';
import Portal from './components/Portal.jsx';
import Inicio from './pages/Inicio.jsx';
import Catalogo from './pages/Catalogo.jsx';
import Alerta from './pages/Alerta.jsx';
import Ubicacion from './pages/Ubicacion.jsx';
import Acceso from './pages/Acceso.jsx';
import Delivery from './pages/Delivery.jsx';
import { useCarrito } from './hooks/useCarrito.js';
import { useTitulo } from './hooks/useTitulo.js';
import temaCss from './styles/tema.css?raw';
import inicioCss from './styles/index.css?raw';
import catalogoCss from './styles/catalogo.css?raw';
import alertaCss from './styles/alerta.css?raw';
import ubicacionCss from './styles/ubicacion.css?raw';
import accesoCss from './styles/login.css?raw';
import deliveryCss from './styles/registro.css?raw';

const pantallas = [
  { ruta: '/', titulo: 'Inicio', css: inicioCss, Pagina: Inicio },
  { ruta: '/catalogo', titulo: 'Catálogo', css: catalogoCss, Pagina: Catalogo },
  { ruta: '/alerta', titulo: 'Alerta', css: alertaCss, Pagina: Alerta },
  { ruta: '/ubicacion', titulo: 'Ubicación', css: ubicacionCss, Pagina: Ubicacion },
  { ruta: '/login', titulo: 'Acceso', css: accesoCss, Pagina: Acceso },
  { ruta: '/registro', titulo: 'Delivery', css: deliveryCss, Pagina: Delivery },
];

const gestion = [
  ['/panel', 'panel', 'Panel de pedidos'],
  ['/caja', 'caja', 'Caja'],
  ['/caja/cobro/:codigo', 'pago', 'Cobro presencial'],
  ['/consulta', 'consulta', 'Mis pedidos'],
  ['/actualizar/:codigo', 'actualizar', 'Editar pedido'],
  ['/pago/:codigo', 'pago', 'Pago en línea'],
  ['/comprobante/:codigo', 'comprobante', 'Constancia de pago'],
];

export default function App() {
  const carrito = useCarrito();
  const { pathname, key } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [key]);
  const ruta = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const pantalla = pantallas.find((item) => item.ruta === ruta);
  const gestionActual = gestion.find(([path]) => matchPath(path, ruta));
  useTitulo(pantalla?.titulo ?? gestionActual?.[2] ?? 'Página no encontrada');

  return (
    <>
      <style>{pantalla?.css ?? inicioCss}</style>
      {ruta !== "/login" && <style>{temaCss}</style>}
      <Routes>
        {pantallas.map(({ ruta, Pagina }) => (
          <Route key={ruta} path={ruta} element={
            ruta === '/login' ? <Pagina /> : <Portal carrito={carrito}><Pagina carrito={carrito} /></Portal>
          } />
        ))}
        {gestion.map(([path, vista]) => (
          <Route key={path} path={path} element={<Portal carrito={carrito}>
            <GestionPedidos key={path} vista={vista} />
          </Portal>} />
        ))}
        <Route path="*" element={<Portal carrito={carrito}><h2>Página no encontrada</h2><Link to="/">Volver al inicio</Link></Portal>} />
      </Routes>
    </>
  );
}
