import { useRef } from 'react';
import { Link } from 'react-router-dom';
import ProductoCard from '../components/ProductoCard.jsx';
import { productos } from '../data/productos.js';

export default function Inicio() {
  const consulta = useRef(null);
  function abrirConsulta(event) {
    event.preventDefault();
    consulta.current.open = true;
    consulta.current.scrollIntoView({ block: 'start' });
    consulta.current.querySelector('summary').focus({ preventScroll: true });
  }

  return (<>
        <section className="hero">
            <div className="hero-texto">
                <h2 className="titulo-bienvenida"><span>Bienvenido a</span> <span>FarmaSalud Perú</span></h2>
                <p>Portal de orientación farmacéutica, consulta de medicamentos y entrega a domicilio. Encuentra información clara, atención personalizada y opciones para recibir tus medicamentos.</p>
                <div className="hero-botones">
                    <Link to="/catalogo" className="btn-primary">Ver catálogo</Link>
                    <Link to="/registro" className="btn-secundario">Solicitar delivery</Link>
                </div>
            </div>
            <img src="/img/portada_farmacia.jpg" alt="Farmacéutica atendiendo en la farmacia" className="hero-foto" />
        </section>

        <h3 className="titulo-seccion">Nuestros servicios</h3>
        <div className="grid-servicios">
                <article className="servicio-card">
                    <span className="servicio-icono"><img src="/img/orientacion.png" alt="Orientación" className="servicio-icon-img" /></span>
                    <h4>Orientación farmacéutica</h4>
                    <p>Aprende a usar tus medicamentos con seguridad: dosis, conservación y cuándo consultar.</p>
                    <a href="#consulta-profesional" className="enlace-servicio" onClick={abrirConsulta}>Consultar con un profesional</a>
                </article>
                <article className="servicio-card">
                    <span className="servicio-icono"><img src="/img/delivery_domicilio.jpg" alt="Delivery" className="servicio-icon-img" /></span>
                    <h4>Delivery a domicilio</h4>
                    <p>Registra tu solicitud y consulta la tarifa de entrega.</p>
                    <Link to="/registro" className="enlace-servicio">Solicitar envío</Link>
                </article>
                <article className="servicio-card">
                    <span className="servicio-icono"><img src="/img/Alerta2.png" alt="Recordatorio" className="servicio-icon-img" /></span>
                    <h4>Recordatorio de tratamiento</h4>
                    <p>Programa avisos para renovar tus recetas continuas a tiempo.</p>
                    <Link to="/alerta" className="enlace-servicio">Ver alertas</Link>
                </article>
        </div>

        <div className="vistos">
            <div className="vistos-cab"><h3 className="titulo-seccion">Los más vistos</h3><Link to="/catalogo">Ver todo el catálogo ›</Link></div>
            <div className="grid-vistos">{productos.map(producto => <ProductoCard key={producto.id} producto={producto} destacado />)}</div>
        </div>
        <details className="consulta-profesional" id="consulta-profesional" ref={consulta}>
            <summary>Consultar con un profesional</summary>
            <div className="contenido-consulta">
                <h3>Orientación farmacéutica presencial</h3>
                <p>Lleva tu receta si la tienes, una lista de los medicamentos que usas y tus preguntas. Revisa los horarios antes de visitar una sede.</p>
                <div className="temas">
            <details className="tema" open={true}>
                <summary>Antes de tomar un medicamento</summary>
                <ul><li>Lee el prospecto y confirma el nombre, la concentración y la fecha de vencimiento.</li><li>Sigue la indicación de tu médico o farmacéutico; no cambies la dosis por tu cuenta.</li><li>Informa si tienes alergias, si estás embarazada o en periodo de lactancia, o si tomas otros medicamentos.</li></ul>
            </details>
            <details className="tema">
                <summary>Cómo tomarlo correctamente</summary>
                <ul><li>Respeta la dosis y los horarios indicados; usar una alarma ayuda a no olvidarlos.</li><li>Si olvidas una dosis, no tomes el doble: consulta a tu farmacéutico o médico.</li><li>No tritures ni abras tabletas o cápsulas sin preguntar; algunas están diseñadas para liberarse lentamente.</li></ul>
            </details>
            <details className="tema">
                <summary>Antibióticos: uso responsable</summary>
                <ul><li>Se usan solo con receta médica.</li><li>Completa el tratamiento indicado aunque te sientas mejor.</li><li>No los compartas ni guardes sobrantes para otra ocasión.</li></ul>
            </details>
            <details className="tema">
                <summary>Venta libre y bajo prescripción</summary>
                <ul><li>Los de venta libre sirven para molestias leves y por tiempo corto.</li><li>Los de venta bajo prescripción requieren una receta médica vigente.</li><li>Si los síntomas persisten o empeoran, consulta con un profesional de salud.</li></ul>
            </details>
            <details className="tema">
                <summary>Precauciones e interacciones</summary>
                <ul><li>Evita combinar varios productos que tengan el mismo principio activo.</li><li>Consulta antes de mezclar medicamentos con alcohol, suplementos o plantas medicinales.</li><li>En niños, adultos mayores, embarazo y lactancia, pide orientación antes de usar cualquier medicamento.</li></ul>
            </details>
            <details className="tema">
                <summary>Conservación y desecho</summary>
                <ul><li>Guárdalos en un lugar fresco y seco, protegidos de la luz y fuera del alcance de los niños.</li><li>Evita el baño y la cocina: la humedad y el calor deterioran los medicamentos.</li><li>No uses medicamentos vencidos ni con el envase dañado.</li></ul>
            </details>
            <details className="tema">
                <summary>Cuándo acudir a un médico</summary>
                <ul><li>Si aparecen ronchas extensas, hinchazón de cara o labios, o dificultad para respirar, busca atención de emergencia de inmediato.</li><li>Si la fiebre o el dolor no ceden o se intensifican.</li><li>Si tienes un tratamiento continuo (por ejemplo, para la presión), no lo suspendas sin consultar y renueva tu receta a tiempo.</li></ul>
            </details>
                            </div>
                <Link to="/ubicacion" className="btn-primary">Ver sede y horario</Link>
            </div>
        </details>
        </>
  );
}
