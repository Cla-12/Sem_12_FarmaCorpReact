import { useState } from 'react';
import { Link } from 'react-router-dom';
import { modoDemo, guardarPedido } from '../api/demo.js';
import { registrarPedido } from '../api/delivery.js';
import { leerSesion } from '../utils/sesion.js';
import { productos } from '../data/productos.js';
import { normalizar } from './Catalogo.jsx';
import { calcularMontoServicio, formatearSoles } from '../utils/tarifario.js';

export default function Delivery({ carrito }) {
  const [busqueda, setBusqueda] = useState('');
  const visibles = productos.filter(({ nombre }) => normalizar(nombre).includes(normalizar(busqueda)));
  const requiereReceta = carrito.lineas.some(({ categoria }) => categoria === 'receta');
  const [frio, setFrio] = useState(false);
  const [error, setError] = useState('');
  const [codigo, setCodigo] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const sesion = leerSesion();
  const monto = calcularMontoServicio({ requiere_frio: frio ? 'on' : null });

  async function enviar(event) {
    event.preventDefault();
    if (ocupado) return;
    setError('');
    setCodigo('');
    const formulario = event.currentTarget;
    const datos = new FormData(formulario);
    datos.set('medicamentos', carrito.lineas.map(({ nombre, cantidad }) => nombre + ' x' + cantidad).join(', '));
    for (const campo of ['nombre', 'direccion']) {
      datos.set(campo, datos.get(campo).trim());
    }
    const nombre = datos.get('nombre');
    const direccion = datos.get('direccion');
    const medicamentos = datos.get('medicamentos');
    const receta = datos.get('receta');

    if (nombre.length < 3 || nombre.length > 120 || !/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s.'-]+$/.test(nombre)) {
      setError('Ingresa un nombre válido de 3 a 120 caracteres.');
      return;
    }
    if (!carrito.lineas.length) {
      setError('Agrega al menos un medicamento al carrito.');
      return;
    }
    if (direccion.length < 5 || direccion.length > 200 || medicamentos.length > 255) {
      setError('Revisa la dirección y la longitud de tu lista de medicamentos.');
      return;
    }
    if (!/^[0-9]{8}$/.test(datos.get('dni_entrega')) || !/^[0-9]{9}$/.test(datos.get('celular_entrega'))) {
      setError('Ingresa un DNI de 8 dígitos y un celular de 9 dígitos.');
      return;
    }
    if (requiereReceta && !receta.name) {
      setError('Adjunta la receta para los medicamentos que la requieren.');
      return;
    }
    if (receta.name && !receta.type.startsWith('image/') && receta.type !== 'application/pdf') {
      setError('La receta debe ser una imagen o un PDF.');
      return;
    }
    if (!receta.name) datos.delete('receta');
    if (sesion?.usuario?.rol !== 'cliente') {
      setError('Inicia sesión con una cuenta de cliente para enviar el pedido.');
      return;
    }
    setOcupado(true);
    try {
      const pedido = modoDemo && sesion.demo
        ? guardarPedido({ nombre, direccion, medicamentos, requiere_frio: datos.get('requiere_frio'),
            recetaAdjunta: Boolean(receta.name), origen: 'cliente' })
        : await registrarPedido(datos, sesion.token);
      if (!pedido?.codigo) throw new Error('La API no devolvió un código de seguimiento.');
      setCodigo(pedido.codigo);
      formulario.reset();
      carrito.vaciar();
      setFrio(false);
    } catch (problema) {
      setError(problema.message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="delivery-pagina">
      <div className="banner-pagina">
        <h2>Solicitud de delivery</h2>
        <p>Elige tus medicamentos, completa tus datos de envío y revisa el resumen de tu pedido.</p>
      </div>
      {modoDemo && <p>Demostración local. Usa datos ficticios. La receta se valida sin guardar el archivo.</p>}
      <form id="form-delivery" className="delivery-layout" onSubmit={enviar}>
        <div className="delivery-col">
          <section className="paso" aria-labelledby="seleccionar-medicamentos">
            <h3 id="seleccionar-medicamentos"><span className="paso-num">1</span> Elige tus medicamentos</h3>
            <div className="campo-busqueda-delivery">
            <label htmlFor="buscar-delivery">Buscar medicamento</label>
            <input id="buscar-delivery" type="search" placeholder="Ejemplo: ibuprofeno" value={busqueda} onChange={event => setBusqueda(event.target.value)} />
            </div>
            <div className="selector-productos">
              {visibles.map(producto => {
                const cantidad = carrito.lineas.find(item => item.id === producto.id)?.cantidad ?? 0;
                return <article key={producto.id} className={`sel-card${cantidad ? ' elegido' : ''}${producto.disponible ? '' : ' agotado'}`}>
                  <img src={`/img/${producto.imagen}`} alt="" />
                  <div className="sel-info">
                    <span className={`badge ${producto.categoria}`}>{producto.categoria === 'libre' ? 'Venta libre' : 'Requiere receta'}</span>
                    <strong>{producto.nombre}</strong>
                    <small>Caja de {producto.tabletas} tabletas</small>
                    <span className="sel-precio">{formatearSoles(producto.precio)}</span>
                  </div>
                  <div className="sel-control">
                    {cantidad ? <div className="carrito-cant">
                      <button className="cant-btn" type="button" aria-label={`Quitar una unidad de ${producto.nombre}`} onClick={() => carrito.quitar(producto.id)}>−</button>
                      <span>{cantidad}</span>
                      <button className="cant-btn" type="button" aria-label={`Agregar una unidad de ${producto.nombre}`} onClick={() => carrito.agregar(producto.id)}>+</button>
                    </div> : <button className="btn-card" type="button" disabled={!producto.disponible} onClick={() => carrito.agregar(producto.id)}>
                      {producto.disponible ? '+ Agregar' : 'No disponible'}
                    </button>}
                  </div>
                </article>;
              })}
            </div>
            {!visibles.length && <p role="status">No se encontraron medicamentos.</p>}
          </section>
          <fieldset className="paso" disabled={ocupado}>
            <h3><span className="paso-num">2</span> Datos para el envío</h3>
            <label htmlFor="del-nombre">Nombre Completo</label>
            <input id="del-nombre" name="nombre" type="text" required minLength={3} maxLength={120} />
            <div className="datos-contacto">
              <div>
                <label htmlFor="del-dni">DNI</label>
                <input id="del-dni" name="dni_entrega" type="text" inputMode="numeric" pattern="[0-9]{8}" maxLength={8} required />
              </div>
              <div>
                <label htmlFor="del-celular">Celular</label>
                <input id="del-celular" name="celular_entrega" type="tel" inputMode="numeric" pattern="[0-9]{9}" maxLength={9} required />
              </div>
            </div>
            <label htmlFor="del-direccion">Dirección de entrega</label>
            <input id="del-direccion" name="direccion" type="text" required minLength={5} maxLength={200} />
            <div className="bloque-receta" hidden={!requiereReceta}>
            <label htmlFor="del-receta">Adjuntar Receta Médica (PDF o Imagen)</label>
            <input id="del-receta" name="receta" type="file" required={requiereReceta} accept="application/pdf,image/*" />
            </div>
            <label className="check-frio">
              <input name="requiere_frio" type="checkbox" checked={frio} onChange={(event) => setFrio(event.target.checked)} />
              Requiere transporte refrigerado (+ S/ 10.00)
            </label>
          </fieldset>
        </div>
        <aside id="resumen-pedido" className="resumen-pedido" aria-labelledby="titulo-resumen">
            <h3 id="titulo-resumen">Resumen del pedido</h3>
            {!carrito.lineas.length && <p>Aún no elegiste medicamentos.</p>}
            {carrito.lineas.map(({ id, nombre, cantidad }) => (
              <div key={id} className="linea-resumen">
                <span>{nombre} × {cantidad}</span>
                <button className="cant-btn" type="button" aria-label={`Quitar una unidad de ${nombre}`} onClick={() => carrito.quitar(id)}>−</button>
                <button className="cant-btn" type="button" aria-label={`Agregar una unidad de ${nombre}`} onClick={() => carrito.agregar(id)}>+</button>
              </div>
            ))}
          <dl className="resumen-totales" aria-live="polite">
            <div><dt>Medicamentos (referencial)</dt><dd>{formatearSoles(carrito.total)}</dd></div>
            <div className="total"><dt>Servicio de delivery a pagar</dt><dd>{formatearSoles(monto)}</dd></div>
          </dl>
          <p className="resumen-nota">El pago en línea corresponde al servicio de delivery. Los precios de los medicamentos son referenciales.</p>
          {error && <p role="alert">{error}</p>}
          {codigo && <p role="status">Pedido registrado. Código de seguimiento: <strong>{codigo}</strong> · <Link to="/consulta">Mis pedidos</Link></p>}
          {sesion?.usuario?.rol !== 'cliente' && <p><Link to="/login">Inicia sesión</Link> para enviar tu pedido.</p>}
          <button type="submit" disabled={ocupado} className="btn-delivery btn-enviar-delivery">{ocupado ? 'Enviando…' : 'Enviar Pedido'}</button>
        </aside>
      </form>
    </section>
  );
}
