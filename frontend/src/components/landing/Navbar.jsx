import { Link } from 'react-router-dom'

const enlaces = [
    { href: '#funcionalidades', texto: 'Funcionalidades' },
    { href: '#como-funciona', texto: 'Cómo funciona' },
    { href: '#roles', texto: 'Roles' },
    { href: '#preguntas', texto: 'Preguntas' },
]

export default function Navbar() {
    return (
        <header className="nav">
            <div className="nav__inner">
                <Link to="/" className="logo">&gt;_ DevRoute</Link>
                <nav className="nav__links" aria-label="Secciones de la página">
                    {enlaces.map((e) => (
                        <a key={e.href} href={e.href}>{e.texto}</a>
                    ))}
                </nav>
                <div className="nav__actions">
                    <Link to="/login" className="btn btn--outline btn--sm">Iniciar sesión</Link>
                    <Link to="/registro" className="btn btn--primary btn--sm">Registrarme</Link>
                </div>
            </div>
        </header>
    )
}