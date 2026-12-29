import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Campo from '../components/auth/Campo.jsx'
import { useAuth } from '../context/useAuth.js'
import { rutaPorRol } from '../lib/roles.js'
import './auth.css'

export default function Login() {
    const { perfil, cargando, errorSesion, iniciarSesion } = useAuth()
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    // Si ya hay sesión (o se acaba de iniciar), va directo al dashboard de su rol.
    if (!cargando && perfil) return <Navigate to={rutaPorRol(perfil.rol)} replace />

    async function enviar(evento) {
        evento.preventDefault()
        const f = new FormData(evento.currentTarget)
        setError('')
        setEnviando(true)
        const resultado = await iniciarSesion(f.get('correo') ?? '', f.get('clave') ?? '')
        if (resultado.error) setError(resultado.error)
        setEnviando(false)
    }

    const mensaje = error || errorSesion

    return (
        <div className="auth auth--split">
            <aside className="auth__marca">
                <Link to="/" className="logo">&gt;_ DevRoute</Link>
                <div>
                    <p className="cmd">$ devroute --perfil --ruta</p>
                    <h2 className="auth__titular">
                        Descubre tu perfil <span className="degradado">ocupacional y tu</span> ruta de aprendizaje.
                    </h2>
                    <p className="auth__texto">
                        Cuestionarios de presaberes y gustos, ruta recomendada y reporte explicativo
                        para Tecnología en Desarrollo de Sistemas Informáticos.
                    </p>
                </div>
                <p className="auth__pie">Unidades Tecnológicas de Santander</p>
            </aside>

            <main className="auth__panel">
                <section className="auth-card" aria-labelledby="login-titulo">
                    <Link to="/" className="logo auth-logo-movil">&gt;_ DevRoute</Link>
                    <h1 id="login-titulo">Iniciar sesión</h1>
                    <form onSubmit={enviar}>
                        <Campo
                            id="correo"
                            etiqueta="Correo"
                            type="email"
                            placeholder="usuario@uts.edu.co"
                            autoComplete="email"
                            required
                        />
                        <Campo
                            id="clave"
                            etiqueta="Contraseña"
                            type="password"
                            placeholder="••••••••"
                            autoComplete="current-password"
                            required
                        />
                        {mensaje && <p className="auth-error" role="alert">{mensaje}</p>}
                        <button type="submit" className="btn btn--primary btn--block" disabled={enviando || cargando}>
                            {enviando || cargando ? 'Ingresando...' : 'Ingresar'}
                        </button>
                    </form>
                    <p className="auth-card__pie">
                        ¿Eres estudiante y aún no tienes cuenta? <Link to="/registro">Regístrate</Link>
                    </p>
                    <Link to="/" className="btn btn--outline btn--sm btn--block auth-volver">
                        ← Volver al inicio
                    </Link>
                </section>
            </main>
        </div>
    )
}