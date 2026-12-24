const funcionalidades = [
    { n: '01', titulo: 'Cuestionario de presaberes', texto: 'Mide tus conocimientos previos con preguntas de opción múltiple.' },
    { n: '02', titulo: 'Cuestionario de gustos', texto: 'Indica en una escala de 1 a 5 qué actividades de sistemas disfrutas más.' },
    { n: '03', titulo: 'Perfil ocupacional', texto: 'Conoce tu afinidad con cada perfil a partir de tus resultados.' },
    { n: '04', titulo: 'Ruta de aprendizaje', texto: 'Recibe una ruta recomendada con pasos, temas y recursos, o elige otra.' },
    { n: '05', titulo: 'Reporte explicativo con IA', texto: 'Entiende por qué se recomienda tu perfil y qué conocimientos reforzar.' },
    { n: '06', titulo: 'Elige tu propia ruta', texto: 'Si ya sabes qué quieres, explora las rutas disponibles sin hacer los cuestionarios.' },
]

export default function Funcionalidades() {
    return (
        <section id="funcionalidades" className="seccion">
            <p className="cmd">$ devroute --funcionalidades</p>
            <h2 className="seccion__titulo">Qué puedes hacer en DevRoute</h2>
            <div className="grid grid--3">
                {funcionalidades.map((f) => (
                    <article key={f.n} className="card">
                        <span className="card__num">{f.n}</span>
                        <h3>{f.titulo}</h3>
                        <p>{f.texto}</p>
                    </article>
                ))}
            </div>
        </section>
    )
}