import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { formatearSoles } from '../utils/tarifario.js';

export default function Carrito({ carrito }) {
  const panel = useRef(null);
  const cerrar = () => panel.current.close();
  const { lineas, total, unidades, agregar, quitar, vaciar } = carrito;

  return (
    <>
      <button type="button" className="btn-login-header" aria-haspopup="dialog" onClick={() => panel.current.showModal()}>
        Carrito ({unidades})
      </button>
      <dialog ref={panel} className="carrito-panel abierto carrito-dialogo" aria-labelledby="titulo-carrito"
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
          if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) cerrar();
        }}>
        <div className="carrito-cab">
          <h3 id="titulo-carrito">Tu carrito</h3>
          <button className="carrito-cerrar" type="button" aria-label="Cerrar carrito" onClick={cerrar}>×</button>
        </div>
        {lineas.length ? (
          <>
            <ul className="carrito-lista">
              {lineas.map(({ id, nombre, imagen, cantidad, precio }) => (
                <li className="carrito-item" key={id}>
                  <img src={`/img/${imagen}`} alt="" />
                  <div className="carrito-info"><strong>{nombre}</strong><small>{formatearSoles(precio)} por unidad</small></div>
                  <div className="carrito-der">
                    <strong className="carrito-linea">{formatearSoles(precio * cantidad)}</strong>
                    <div className="carrito-cant">
                      <button className="cant-btn" type="button" onClick={() => quitar(id)} aria-label={`Quitar una unidad de ${nombre}`}>−</button>
                      <span>{cantidad}</span>
                      <button className="cant-btn" type="button" onClick={() => agregar(id)} aria-label={`Agregar una unidad de ${nombre}`}>+</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="carrito-pie">
              <p className="carrito-total">Subtotal referencial <strong>{formatearSoles(total)}</strong></p>
              <p className="carrito-nota">El pago en línea corresponde al servicio de delivery.</p>
              <Link className="btn-primary carrito-seguir" to="/registro" onClick={cerrar}>Continuar con el delivery</Link>
              <button type="button" className="carrito-vaciar" onClick={vaciar}>Vaciar carrito</button>
            </div>
          </>
        ) : <div className="carrito-vacio">
          <p>Tu carrito está vacío.</p>
          <Link className="btn-primary" to="/catalogo" onClick={cerrar}>Ver catálogo</Link>
        </div>}
      </dialog>
    </>
  );
}
