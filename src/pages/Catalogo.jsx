import { Link } from 'react-router-dom';
import { useState } from 'react';
import ProductoCard from '../components/ProductoCard.jsx';
import { productos } from '../data/productos.js';

const categorias = [['todas', 'Todas'], ['libre', 'Venta libre'], ['receta', 'Bajo prescripción']];

export function normalizar(texto) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

export default function Catalogo({ carrito }) {
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('todas');
  const visibles = productos.filter((producto) =>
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
          {visibles.length ? <div className="grid-container" id="grid-catalogo">
            {visibles.map(producto => <ProductoCard key={producto.id} producto={producto} agregar={carrito.agregar} />)}
          </div> : <p>No se encontraron medicamentos.</p>}
        </div>
      </div>
    </>
  );
}
