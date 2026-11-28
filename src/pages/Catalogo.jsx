import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ProductoCard from '../components/ProductoCard.jsx';
import { consultarProductos } from '../api/productos.js';
import { productos } from '../data/productos.js';

const categorias = [['todas', 'Todas'], ['libre', 'Venta libre'], ['receta', 'Bajo prescripción']];

export function normalizar(texto) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

export default function Catalogo({ carrito }) {
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('todas');
  const remoto = Boolean(import.meta.env.VITE_API_URL?.trim());
  const [catalogo, setCatalogo] = useState(() => remoto ? [] : productos);
  const [estado, setEstado] = useState(remoto ? 'Cargando catálogo…' : '');
  useEffect(() => {
    if (!remoto) return;
    const peticion = new AbortController();
    consultarProductos(peticion.signal).then(datos => {
      if (peticion.signal.aborted) return;
      setCatalogo(datos);
      setEstado('');
    }).catch(() => {
      if (!peticion.signal.aborted) setEstado('No se pudo cargar el catálogo del servidor.');
    });
    return () => peticion.abort();
  }, [remoto]);
  const visibles = catalogo.filter((producto) =>
    (categoria === 'todas' || producto.categoria === categoria) &&
    normalizar(producto.nombre).includes(normalizar(busqueda))
  );

  return (
    <>
      <nav className="ruta-catalogo" aria-label="Ruta de navegación"><Link to="/">Inicio</Link> / <span aria-current="page">Catálogo</span></nav>
      <section className="banner-pagina">
        <h2>Catálogo de medicamentos</h2>
        <p>Consulta las presentaciones, los precios referenciales y la disponibilidad.</p>
      </section>
      <div className="catalogo-layout">
        <aside className="filtros-lateral" aria-label="Filtros">
          <h3>Tipo de venta</h3>
          {categorias.map(([valor, etiqueta]) => (
            <button key={valor} type="button" className={`filtro-op${categoria === valor ? ' activo' : ''}`}
              aria-pressed={categoria === valor} onClick={() => setCategoria(valor)}>{etiqueta}</button>
          ))}
        </aside>
        <div className="catalogo-resultados">
          <div className="barra-busqueda">
            <div className="campo-busqueda">
              <label htmlFor="buscar">Buscar medicamento</label>
              <input id="buscar" type="search" placeholder="Ejemplo: ibuprofeno"
                value={busqueda} onChange={event => setBusqueda(event.target.value)} />
            </div>
            <p className="contador" aria-live="polite">{visibles.length} {visibles.length === 1 ? 'medicamento' : 'medicamentos'}</p>
          </div>
          {estado ? <p role="status">{estado}</p> : visibles.length ? <div className="grid-container" id="grid-catalogo">
            {visibles.map(producto => <ProductoCard key={producto.id} producto={producto} agregar={carrito.agregar} />)}
          </div> : <p>No se encontraron medicamentos.</p>}
        </div>
      </div>
    </>
  );
}
