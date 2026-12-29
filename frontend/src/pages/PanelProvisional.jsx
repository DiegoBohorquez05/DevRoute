import { useAuth } from '../context/useAuth.js'
import './auth.css'

// Marcador temporal de los dashboards: se reemplaza por el diseño de cada rol.
export default function PanelProvisional({ titulo }) {
    const { perfil, cerrarSesion } = useAuth()

    return (
        <main className="auth auth--centro">
            <section className="auth-card" aria-labelledby="panel-titulo">
                <span className="logo">&gt;_ DevRoute</span>
                <p className="cmd" style={{ marginTop: '0.8rem' }}>$ bienvenido, {perfil.nombre}</p>
                <h1 id="panel-titulo">{titulo}</h1>
                <p className="campo__ayuda">Rol: {perfil.rol} · {perfil.correo}</p>
                <p className="auth-aviso">Dashboard en construcción: aquí irá el diseño del mockup.</p>
                <button type="button" onClick={cerrarSesion} className="btn btn--outline btn--sm btn--block auth-volver">
                    Cerrar sesión
                </button>
            </section>
        </main>
    )
}