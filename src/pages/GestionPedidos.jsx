import { useState } from 'react';
import { Link, Navigate, matchPath, useLocation, useNavigate, useParams } from 'react-router-dom';
import { cobrarPedido, eliminarPedido, guardarPedido, leerPedidos, modoDemo } from '../api/demo.js';
import { leerSesion } from '../utils/sesion.js';
import { formatearSoles } from '../utils/tarifario.js';

const roles = {
  panel: ['administrador', 'empleado'],
  caja: ['cajero'],
  consulta: ['cliente'],
  actualizar: ['cliente'],
  pago: ['cliente'],
  comprobante: ['cliente', 'cajero', 'administrador', 'empleado'],
};

export default function GestionPedidos({ vista }) {
  const { pathname } = useLocation();
  const sesion = leerSesion();
  const permitidos = matchPath('/caja/cobro/:codigo', pathname) ? ['cajero'] : roles[vista];
  if (!sesion) return <Navigate to="/login" replace />;
  if (!permitidos.includes(sesion.usuario?.rol)) return <p role="alert">Tu rol no tiene acceso a esta pantalla.</p>;
  if (!modoDemo || !sesion.demo) return <p role="status">Esta pantalla requiere que el backend habilite el flujo de pedidos y pagos.</p>;
  return <GestionDemo vista={vista} rol={sesion.usuario.rol} />;
}

function GestionDemo({ vista, rol }) {
  const { codigo } = useParams();
  const navegar = useNavigate();
  const [pedidos, setPedidos] = useState(leerPedidos);
  const [editar, setEditar] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const pedido = pedidos.find(item => item.codigo === codigo && (rol !== 'cliente' || item.origen === 'cliente'));
  const panel = vista === 'panel';
  const caja = vista === 'caja';
  const lista = pedidos.filter(item => (vista !== 'consulta' || item.origen === 'cliente')
    && (!caja || [item.codigo, item.nombre].some(texto => texto.toLowerCase().includes(filtro.trim().toLowerCase()))));

  function operar(accion, exito) {
    setError('');
    setMensaje('');
    try {
      const resultado = accion();
      setPedidos(leerPedidos());
      setMensaje(exito);
      return resultado;
    } catch (problema) {
      setError(problema.message);
    }
  }

  const titulos = {
    panel: 'Panel de pedidos de delivery', caja: 'Módulo de Caja', consulta: 'Mis pedidos de delivery',
    actualizar: 'Editar mi pedido', pago: 'Pago en línea', comprobante: 'Constancia de pago',
  };
  return (
    <section className="content-section gestion-pedidos">
      <h2>{titulos[vista]}</h2>
      <p>Demostración local con datos ficticios.</p>
      {mensaje && <p role="status">{mensaje}</p>}
      {error && <p role="alert">{error}</p>}

      {panel && <FormularioPedido key={editar?.codigo ?? 'nuevo'} pedido={editar} personal
        cambiarEstado={rol === 'administrador'} cancelar={() => setEditar(null)} guardar={datos => {
          const guardado = operar(() => guardarPedido({ origen: 'panel', ...editar, ...datos }, editar), 'Pedido guardado.');
          if (guardado) setEditar(null);
        }} />}

      {caja && <>
        <label htmlFor="buscar-caja">Buscar por código o nombre</label>
        <input id="buscar-caja" type="search" value={filtro} onChange={event => setFiltro(event.target.value)} />
        <p>Total cobrado en esta demostración: {formatearSoles(pedidos.reduce((total, item) => total + (item.pago ? item.monto : 0), 0))}</p>
      </>}

      {(panel || caja || vista === 'consulta') && (
        lista.length ? <div className="tabla-wrap"><table>
          <thead><tr><th>Código</th><th>Cliente</th><th>Medicamentos</th><th>Estado</th><th>Tarifa</th><th>Pago</th><th>Acciones</th></tr></thead>
          <tbody>{lista.map(item => <tr key={item.codigo}>
            <td>{item.codigo}</td><td>{item.nombre}</td><td>{item.medicamentos}</td><td>{item.estado}</td>
            <td>{formatearSoles(item.monto)}</td><td>{item.pago ? 'Pagado' : 'Pendiente'}</td>
            <td>
              {panel && <button type="button" onClick={() => setEditar(item)}>Editar</button>}
              {panel && rol === 'administrador' && !item.pago && <button type="button" onClick={() => {
                if (window.confirm('¿Eliminar este pedido de demostración?')) {
                  operar(() => eliminarPedido(item), 'Pedido eliminado.');
                  if (editar?.codigo === item.codigo) setEditar(null);
                }
              }}>Eliminar</button>}
              {vista === 'consulta' && item.estado === 'registrado' && !item.pago && <Link to={`/actualizar/${item.codigo}`}>Editar</Link>}
              {!panel && !item.pago && item.estado !== 'rechazado' && <Link to={`${caja ? '/caja/cobro' : '/pago'}/${item.codigo}`}>{caja ? 'Cobrar' : 'Pagar'}</Link>}
              {item.pago && <Link to={`/comprobante/${item.codigo}`}>Ver constancia</Link>}
            </td>
          </tr>)}</tbody>
        </table></div> : <p>No se encontraron pedidos.</p>
      )}

      {vista === 'actualizar' && (pedido?.estado === 'registrado' && !pedido.pago
        ? <FormularioPedido key={codigo} pedido={pedido} guardar={datos => {
          if (operar(() => guardarPedido(datos, pedido), 'Pedido actualizado.')) navegar('/consulta');
        }} />
        : <p>El pedido no está disponible para edición.</p>)}

      {vista === 'pago' && (pedido && !pedido.pago && pedido.estado !== 'rechazado'
        ? <form onSubmit={event => {
          event.preventDefault();
          const metodo = new FormData(event.currentTarget).get('metodo');
          const cobrado = operar(() => cobrarPedido(pedido, metodo), 'Pago simulado.');
          if (cobrado) navegar(`/comprobante/${cobrado.codigo}`);
        }}>
          <p>{pedido.codigo} · {formatearSoles(pedido.monto)}</p>
          <label>Medio de pago <select name="metodo" required defaultValue="">
            <option value="" disabled>Selecciona un medio</option>
            {rol === 'cajero' && <option>Efectivo</option>}
            <option>{rol === 'cajero' ? 'Tarjeta POS' : 'Tarjeta'}</option>
            <option>Billetera electrónica</option>
          </select></label>
          <button className="btn-primary" type="submit">Simular {rol === 'cajero' ? 'cobro' : 'pago'}</button>
        </form>
        : <p>El pedido no está disponible para pago.</p>)}

      {vista === 'comprobante' && (pedido?.pago ? <>
        <p>Constancia de demostración · {pedido.codigo}</p>
        <p>Medio: {pedido.pago.metodo} · Importe: {formatearSoles(pedido.monto)}</p>
        <p>Fecha: {new Date(pedido.pago.fecha).toLocaleString('es-PE')}</p>
        <button className="btn-primary" type="button" onClick={() => window.print()}>Imprimir constancia</button>
      </> : <p>No hay constancia disponible para este pedido.</p>)}
    </section>
  );
}

function FormularioPedido({ pedido, personal, cambiarEstado, cancelar, guardar }) {
  return <form onSubmit={event => {
    event.preventDefault();
    const formulario = event.currentTarget;
    const datos = Object.fromEntries(new FormData(formulario));
    for (const campo of ['nombre', 'direccion', ...(personal ? ['medicamentos'] : [])]) {
      datos[campo] = datos[campo].trim();
      if (datos[campo].length < (campo === 'direccion' ? 5 : 3)) {
        formulario.elements[campo].setCustomValidity('Completa este campo con datos válidos.');
        formulario.reportValidity();
        return;
      }
    }
    guardar(datos);
    if (!pedido) formulario.reset();
  }} onInput={event => event.target.setCustomValidity?.('')}>
    <label>Nombre completo <input name="nombre" required minLength={3} maxLength={120} defaultValue={pedido?.nombre} /></label>
    <label>Dirección de entrega <input name="direccion" required minLength={5} maxLength={200} defaultValue={pedido?.direccion} /></label>
    {personal && <label>Medicamentos solicitados <input name="medicamentos" required minLength={3} maxLength={255} defaultValue={pedido?.medicamentos} /></label>}
    {personal && cambiarEstado && pedido && <label>Estado <select name="estado" defaultValue={pedido.estado}>
      <option value="registrado">Registrado</option><option value="atendido">Atendido</option><option value="rechazado">Rechazado</option>
    </select></label>}
    <label><input name="requiere_frio" type="checkbox" defaultChecked={pedido?.requiere_frio} disabled={Boolean(pedido?.pago)} /> Transporte refrigerado (+ S/ 10)</label>
    <div><button type="submit" className="btn-primary">{pedido ? 'Guardar cambios' : 'Crear pedido'}</button>
    {personal && pedido && <button type="button" onClick={cancelar}>Cancelar edición</button>}</div>
  </form>;
}
