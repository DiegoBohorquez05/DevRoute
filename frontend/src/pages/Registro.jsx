import { useState } from 'react'
import { Link } from 'react-router-dom'
import Campo from '../components/auth/Campo.jsx'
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
    const [errores, setErrores] = useState({})
    const [aviso, setAviso] = useState('')

    function enviar(evento) {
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
        setAviso('')
        if (Object.keys(encontrados).length === 0) {
            // TODO(auth): conectar con Supabase Auth (signUp con nombre y consentimiento
            // en user_metadata) en el siguiente paso.
            setAviso('Vista maquetada: el registro se conectará con Supabase en el siguiente paso.')
        }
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

                    <button type="submit" className="btn btn--primary btn--block">Registrarme</button>
                </form>
                {aviso && <p className="auth-aviso" role="status">{aviso}</p>}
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