import { Link } from 'react-router-dom'

export default function CtaFinal() {
    return (
        <>
            <section className="seccion">
                <div className="cta">
                    <h2>Empieza tu ruta hoy</h2>
                    <p>Crea tu cuenta y descubre qué perfil y qué ruta de aprendizaje encajan contigo.</p>
                    <div className="cta__acciones">
                        <Link to="/registro" className="btn btn--primary">Registrarme</Link>
                        <Link to="/login" className="btn btn--outline">Iniciar sesión</Link>
                    </div>
                </div>
            </section>

            <footer className="footer">
                <span>&gt;_ DevRoute · Proyecto de grado</span>
                <span>Unidades Tecnológicas de Santander · [Contacto]</span>
            </footer>
        </>
    )
}