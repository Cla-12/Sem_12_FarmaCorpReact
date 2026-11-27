import { Link } from 'react-router-dom';
import { formatearSoles } from '../utils/tarifario.js';

export default function ProductoCard({ producto, destacado = false, agregar }) {
  const { nombre, imagen, tabletas, categoria, disponible, precio } = producto;
  return (
    <article className={`card card-${categoria}`}>
      <span className={`badge ${categoria}`}>{categoria === 'libre' ? 'Venta libre' : 'Requiere receta'}</span>
      <img src={`/img/${imagen}`} alt={nombre} className="card-img" />
      <div className="card-body">
        <span className="presentation">CAJA {tabletas} TABLETAS</span>
        <h4>{nombre}</h4>
        <p className={`stock-tag ${disponible ? 'disponible' : 'agotado'}`}>
          {disponible ? '✔ Disponible en stock' : '✖ Agotado temporalmente'}
        </p>
        <p className="price">{formatearSoles(precio)} <small>Precio referencial</small></p>
        {destacado ? (
          <Link to="/catalogo" className="btn-card">Ver en catálogo</Link>
        ) : (
          <button type="button" className="btn-card" disabled={!disponible} onClick={() => agregar(producto.id)}>
            {disponible ? '+ Agregar al carrito' : 'No disponible'}
          </button>
        )}
      </div>
    </article>
  );
}
