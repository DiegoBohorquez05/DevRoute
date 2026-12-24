import { Link } from 'react-router-dom'

export default function Hero() {
    return (
        <section className="hero">
            <div className="hero__texto">
                <span className="pill">Orientación ocupacional y rutas de aprendizaje</span>
                <h1 className="hero__titulo">
                    <span className="linea">Descubre tu perfil</span>
                    <span className="linea">ocupacional y</span>
                    <span className="linea">construye tu ruta</span>
                    <span className="linea">de aprendizaje.</span>
                </h1>
                <p className="hero__sub">
                    DevRoute te ayuda a conocer tus presaberes y tus gustos en Tecnología en
                    Desarrollo de Sistemas Informáticos, y te recomienda una ruta con pasos
                    claros para avanzar.
                </p>
                <div className="hero__acciones">
                    <Link to="/registro" className="btn btn--primary">Comenzar ahora</Link>
                    <a href="#como-funciona" className="btn btn--outline">Ver cómo funciona</a>
                </div>
                <ul className="chips">
                    <li>2 cuestionarios</li>
                    <li>1 perfil</li>
                    <li>1 ruta hecha para ti</li>
                </ul>
            </div>

            <div className="terminal" aria-hidden="true">
                <div className="terminal__dots"><i /><i /><i /></div>
                <p className="t-cmd">$ devroute --cuestionarios</p>
                <p className="t-out">&gt; presaberes ........ <b>completado</b></p>
                <p className="t-out">&gt; gustos ............ <b>completado</b></p>
                <p className="t-cmd">$ devroute --perfil</p>
                <p className="t-out">&gt; perfil recomendado: <b>[Perfil ocupacional]</b></p>
                <p className="t-out">&gt; ruta sugerida: <b>[Nombre de la ruta]</b></p>
                <p className="t-cmd">$ devroute --reporte</p>
                <p className="t-out">&gt; reporte explicativo generado <b className="cursor">_</b></p>
            </div>
        </section>
    )
}