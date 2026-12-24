// Respuestas 2–4 redactadas según RF-13, RF-17 y RF-24 / RNF-14 del FDC 125.
const preguntas = [
    {
        q: '¿Quién puede registrarse?',
        a: 'Estudiantes con correo institucional @uts.edu.co.',
    },
    {
        q: '¿Es obligatorio hacer los cuestionarios?',
        a: 'No. Puedes elegir una ruta directamente o resolver los cuestionarios para recibir una recomendación.',
    },
    {
        q: '¿Puedo repetir los cuestionarios?',
        a: 'Sí. Puedes repetirlos y tus resultados anteriores se conservan.',
    },
    {
        q: '¿Qué pasa si la IA no responde?',
        a: 'Sigues viendo tus resultados, tu perfil y tu ruta. El sistema conserva tus resultados y vuelve a intentar generar el reporte.',
    },
]

// Imagen de la sección: pega aquí el enlace (https://...) o una ruta local
// como '/faq.png' si el archivo está en frontend/public/. Vacío = espacio reservado.
const IMAGEN_FAQ = ''
const IMAGEN_FAQ_ALT = 'Ilustración de la sección de preguntas frecuentes'

export default function Faq() {
    return (
        <section id="preguntas" className="seccion">
            <p className="cmd">$ devroute --preguntas</p>
            <h2 className="seccion__titulo">Preguntas frecuentes</h2>
            <div className="faq-layout">
                <div className="faq">
                    {preguntas.map((p) => (
                        <details key={p.q} className="faq__item">
                            <summary>{p.q}</summary>
                            <p>{p.a}</p>
                        </details>
                    ))}
                </div>

                {IMAGEN_FAQ ? (
                    <figure className="faq-media">
                        <img src={IMAGEN_FAQ} alt={IMAGEN_FAQ_ALT} loading="lazy" />
                    </figure>
                ) : (
                    <div className="faq-media faq-media--vacio" aria-hidden="true">
                        Espacio reservado para imagen
                    </div>
                )}
            </div>
        </section>
    )
}