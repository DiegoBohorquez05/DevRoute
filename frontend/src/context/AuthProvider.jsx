import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { AuthContext } from './auth-context.js'

const SIN_CONFIGURAR =
    'Falta configurar Supabase: revisa frontend/.env.local y reinicia npm run dev.'

// Lee el perfil del usuario (public.usuarios) y valida que pueda entrar.
async function obtenerPerfil(idUsuario) {
    const { data, error } = await supabase
        .from('usuarios')
        .select('nombre, correo, activo, roles ( nombre )')
        .eq('id_usuario', idUsuario)
        .maybeSingle()

    if (error) return { error: 'No se pudo cargar tu perfil. Inténtalo de nuevo.' }
    if (!data) return { error: 'Tu cuenta no tiene un perfil en DevRoute. Contacta al administrador.' }
    if (!data.activo) return { error: 'Tu cuenta está deshabilitada. Contacta al administrador.' }
    return { perfil: { nombre: data.nombre, correo: data.correo, rol: data.roles.nombre } }
}

function mensajeLogin(error) {
    switch (error.code) {
        case 'invalid_credentials':
            return 'Correo o contraseña incorrectos.'
        case 'email_not_confirmed':
            return 'Debes confirmar tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.'
        case 'over_request_rate_limit':
            return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
        default:
            return 'No se pudo iniciar sesión. Inténtalo de nuevo.'
    }
}

function mensajeRegistro(error) {
    switch (error.code) {
        case 'user_already_exists':
        case 'email_exists':
            return 'Ya existe una cuenta con ese correo.'
        case 'weak_password':
            return 'La contraseña es muy débil. Usa una más larga o más variada.'
        case 'over_email_send_rate_limit':
        case 'over_request_rate_limit':
            return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
        default:
            return 'No se pudo crear la cuenta. Revisa tus datos e inténtalo de nuevo.'
    }
}

export default function AuthProvider({ children }) {
    const [session, setSession] = useState(null)
    const [sesionLista, setSesionLista] = useState(!supabase)
    // Perfil ya consultado: { id, perfil } (perfil = null si la cuenta no puede entrar).
    const [consulta, setConsulta] = useState(null)
    const [errorSesion, setErrorSesion] = useState('')

    // 1) Estado de la sesión (incluye la sesión guardada al recargar la página).
    useEffect(() => {
        if (!supabase) return undefined
        const { data } = supabase.auth.onAuthStateChange((_evento, nueva) => {
            setSession(nueva)
            setSesionLista(true)
            if (!nueva) setConsulta(null) // al cerrar sesión se descarta el perfil
        })
        return () => data.subscription.unsubscribe()
    }, [])

    // 2) Perfil del usuario. Depende solo del id para no recargarlo en cada
    //    renovación del token.
    const idUsuario = session?.user?.id
    useEffect(() => {
        if (!supabase || !idUsuario) return undefined
        let vigente = true
        obtenerPerfil(idUsuario).then((resultado) => {
            if (!vigente) return
            if (resultado.perfil) {
                setConsulta({ id: idUsuario, perfil: resultado.perfil })
            } else {
                setConsulta({ id: idUsuario, perfil: null })
                setErrorSesion(resultado.error)
                supabase.auth.signOut() // cuenta deshabilitada o sin perfil: no se deja pasar
            }
        })
        return () => {
            vigente = false
        }
    }, [idUsuario])

    const consultaVigente = Boolean(idUsuario) && consulta?.id === idUsuario
    const perfil = consultaVigente ? consulta.perfil : null
    const cargando = Boolean(supabase) && (!sesionLista || (Boolean(idUsuario) && !consultaVigente))

    const iniciarSesion = useCallback(async (correo, clave) => {
        if (!supabase) return { error: SIN_CONFIGURAR }
        setErrorSesion('')
        const { error } = await supabase.auth.signInWithPassword({
            email: correo.trim().toLowerCase(),
            password: clave,
        })
        return error ? { error: mensajeLogin(error) } : {}
    }, [])

    const registrar = useCallback(async ({ nombre, correo, clave }) => {
        if (!supabase) return { error: SIN_CONFIGURAR }
        setErrorSesion('')
        const { data, error } = await supabase.auth.signUp({
            email: correo.trim().toLowerCase(),
            password: clave,
            options: {
                data: { nombre: nombre.trim(), consentimiento: true },
                emailRedirectTo: `${window.location.origin}/login`,
            },
        })
        if (error) return { error: mensajeRegistro(error) }
        // Con la verificación de correo activa, un correo ya registrado no da error:
        // Supabase devuelve un usuario sin identidades.
        if (data.user && data.user.identities?.length === 0) {
            return { error: 'Ya existe una cuenta con ese correo.' }
        }
        return data.session ? {} : { requiereConfirmacion: true }
    }, [])

    const cerrarSesion = useCallback(async () => {
        setErrorSesion('')
        if (supabase) await supabase.auth.signOut()
    }, [])

    const valor = useMemo(
        () => ({ session, perfil, cargando, errorSesion, iniciarSesion, registrar, cerrarSesion }),
        [session, perfil, cargando, errorSesion, iniciarSesion, registrar, cerrarSesion],
    )

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}