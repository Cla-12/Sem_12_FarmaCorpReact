export default function Ubicacion() {
  return (
    <section className="content-section">
            <h2>Sedes y Atención</h2>
            <p><strong>Atención Presencial:</strong> Av. Principal 123, Lima - Perú</p>
            <p><strong>Horario:</strong> Lunes a Sábado de 8:00 am a 8:00 pm</p>
            <p><strong>Teléfono:</strong> (01) 456-7890</p>
            <div className="mapa-sede">
              <h3>Mapa de referencia de Lima</h3>
              <iframe title="Mapa de referencia de Lima, Perú" src="https://www.google.com/maps?q=Lima%2C%20Per%C3%BA&output=embed" loading="lazy" />
            </div>
        </section>
  );
}
