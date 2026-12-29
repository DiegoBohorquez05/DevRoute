import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Campo from '../components/auth/Campo.jsx'
import { useAuth } from '../context/useAuth.js'
import { rutaPorRol } from '../lib/roles.js'
import './auth.css'

const CORREO_UTS = /^[^\s@]+@uts\.edu\.co$/i

function validar({ nombre, correo, clave, consentimiento }) {
    const errores = {}
    if (!nombre.trim()) errores.nombre = 'Escribe tu nombre completo.'
    if (!CORREO_UTS.test(correo.trim())) errores.correo = 'Usa tu correo institucional @uts.edu.co.'
    if (!clave) errores.clave = 'Escribe una contraseña.'
    if (!consentimiento) {
        errores.consentimiento = 'Debes aceptar el tratamiento de datos personales para registrarte.'
    }
    return errores
}

export default function Registro() {
    const { perfil, cargando, registrar } = useAuth()
    const [errores, setErrores] = useState({})
    const [errorServidor, setErrorServidor] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [correoPendiente, setCorreoPendiente] = useState('')

    if (!cargando && perfil) return <Navigate to={rutaPorRol(perfil.rol)} replace />

    async function enviar(evento) {
        evento.preventDefault()
        const f = new FormData(evento.currentTarget)
        const datos = {
            nombre: f.get('nombre') ?? '',
            correo: f.get('correo') ?? '',
            clave: f.get('clave') ?? '',
            consentimiento: f.get('consentimiento') === 'on',
        }
        const encontrados = validar(datos)
        setErrores(encontrados)
        setErrorServidor('')
        if (Object.keys(encontrados).length > 0) return

        setEnviando(true)
        const resultado = await registrar(datos)
        setEnviando(false)
        if (resultado.error) setErrorServidor(resultado.error)
        else if (resultado.requiereConfirmacion) setCorreoPendiente(datos.correo.trim().toLowerCase())
        // Sin verificación de correo, la sesión se abre sola y se redirige al dashboard.
    }

    if (correoPendiente) {
        return (
            <main className="auth auth--centro">
                <section className="auth-card" aria-labelledby="registro-ok">
                    <Link to="/" className="logo">&gt;_ DevRoute</Link>
                    <h1 id="registro-ok">Revisa tu correo</h1>
                    <p className="auth-exito" role="status">
                        Te enviamos un enlace de verificación a <strong>{correoPendiente}</strong>.
                        Confírmalo para poder iniciar sesión.
                    </p>
                    <Link to="/login" className="btn btn--primary btn--block">Ir a iniciar sesión</Link>
                </section>
            </main>
        )
    }

    return (
        <main className="auth auth--centro">
            <section className="auth-card" aria-labelledby="registro-titulo">
                <Link to="/" className="logo">&gt;_ DevRoute</Link>
                <h1 id="registro-titulo">Crear cuenta de estudiante</h1>
                <form onSubmit={enviar} noValidate>
                    <Campo
                        id="nombre"
                        etiqueta="Nombre"
                        type="text"
                        placeholder="Nombre completo"
                        autoComplete="name"
                        error={errores.nombre}
                    />
                    <Campo
                        id="correo"
                        etiqueta="Correo institucional"
                        type="email"
                        placeholder="usuario@uts.edu.co"
                        autoComplete="email"
                        ayuda="Solo se permiten correos @uts.edu.co."
                        error={errores.correo}
                    />
                    <Campo
                        id="clave"
                        etiqueta="Contraseña"
                        type="password"
                        placeholder="••••••••"
                        autoComplete="new-password"
                        error={errores.clave}
                    />

                    <div className="check">
                        <input
                            id="consentimiento"
                            name="consentimiento"
                            type="checkbox"
                            aria-invalid={errores.consentimiento ? 'true' : undefined}
                            aria-describedby={errores.consentimiento ? 'consentimiento-error' : undefined}
                        />
                        <label htmlFor="consentimiento">
                            Acepto el tratamiento de mis datos personales (Ley 1581 de 2012).
                        </label>
                    </div>
                    {errores.consentimiento && (
                        <p id="consentimiento-error" className="campo__error" role="alert" style={{ marginTop: '-0.5rem', marginBottom: '0.9rem' }}>
                            {errores.consentimiento}
                        </p>
                    )}

                    {errorServidor && <p className="auth-error" role="alert">{errorServidor}</p>}
                    <button type="submit" className="btn btn--primary btn--block" disabled={enviando}>
                        {enviando ? 'Creando cuenta...' : 'Registrarme'}
                    </button>
                </form>
                <p className="auth-card__pie">
                    ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
                </p>
                <Link to="/" className="btn btn--outline btn--sm btn--block auth-volver">
                    ← Volver al inicio
                </Link>
            </section>
        </main>
    )
}