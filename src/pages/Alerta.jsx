import { useState } from 'react';
import { productos } from '../data/productos.js';

const clave = 'farmacorp.recordatorios';
const dia = 86400000;
const fechaLocal = new Intl.DateTimeFormat('sv-SE');
const fechaVisible = new Intl.DateTimeFormat('es-PE', { timeZone: 'UTC' });

function cargar() {
  try {
    return JSON.parse(localStorage.getItem(clave)) ?? [];
  } catch {
    return [];
  }
}

export default function Alerta() {
  const [recordatorios, setRecordatorios] = useState(cargar);
  const [error, setError] = useState('');
  const hoy = fechaLocal.format(new Date());

  function guardar(lista) {
    try {
      localStorage.setItem(clave, JSON.stringify(lista));
      setRecordatorios(lista);
      setError('');
      return true;
    } catch {
      setError('No se pudieron guardar los recordatorios en este navegador.');
      return false;
    }
  }

  function agregar(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const datos = new FormData(form);
    const medicamento = datos.get('medicamento').trim();
    const duracion = Number(datos.get('duracion'));
    const anticipacion = Number(datos.get('anticipacion'));
    if (!medicamento) {
      setError('Escribe el nombre del medicamento.');
      return;
    }
    const fin = Date.parse(datos.get('inicio')) + duracion * dia;
    if (guardar([...recordatorios, { id: crypto.randomUUID(), medicamento, fin, anticipacion }])) form.reset();
  }

  return (
    <section className="content-section">
      <div className="recordatorio-header text-center">
        <img src="/img/campana%20alerta.jpg" alt="" className="icono-campana-pulso" />
        <h2>Recordatorio de Renovación de Receta</h2>
        <p>Registra tu tratamiento continuo para saber cuándo debes renovar tu receta.</p>
      </div>
      <div className="recordatorio-layout">
        <form className="card-form" onSubmit={agregar}>
          <h3>Nuevo recordatorio</h3>
          <label htmlFor="medicamento">Medicamento</label>
          <input id="medicamento" name="medicamento" list="lista-medicamentos" placeholder="Ej. Losartán Potásico 50 mg" maxLength={120} required />
          <datalist id="lista-medicamentos">{productos.map(item => <option key={item.id} value={item.nombre} />)}</datalist>
          <div className="fila-doble">
            <div><label htmlFor="fecha-inicio">Inicio del tratamiento</label><input id="fecha-inicio" name="inicio" type="date" defaultValue={hoy} required /></div>
            <div><label htmlFor="duracion">Dura (días)</label><input id="duracion" name="duracion" type="number" min={1} max={365} placeholder="30" required /></div>
          </div>
          <label htmlFor="anticipacion">Avisarme con anticipación</label>
          <select id="anticipacion" name="anticipacion" defaultValue="5">
            {[3, 5, 7, 10].map(valor => <option key={valor} value={valor}>{valor} días antes</option>)}
          </select>
          {error && <p className="error-form" role="alert">{error}</p>}
          <button type="submit" className="btn-guardar">Activar recordatorio</button>
          <p className="nota-local">Los recordatorios se guardan en este dispositivo y se revisan al abrir esta página.</p>
        </form>
        <div className="card-lista">
          <h3>Mis recordatorios</h3>
          {!recordatorios.length && <p className="vacio">Aún no tienes recordatorios activos.</p>}
          <ul className="lista-recordatorios">{recordatorios.map(item => {
            const dias = (item.fin - Date.parse(hoy)) / dia;
            return <li key={item.id}>
              <strong>{item.medicamento}</strong>
              <p>Renovación: {fechaVisible.format(item.fin)}</p>
              {dias <= item.anticipacion && <p role="status">{dias <= 0 ? 'Renovación pendiente' : `Renovar en ${dias} días`}</p>}
              <button type="button" onClick={() => guardar(recordatorios.filter(otro => otro.id !== item.id))}>Eliminar</button>
            </li>;
          })}</ul>
        </div>
      </div>
    </section>
  );
}
