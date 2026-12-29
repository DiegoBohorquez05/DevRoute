import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { rutaPorRol } from '../lib/roles.js'

// Deja pasar solo a usuarios con sesión y con el rol indicado.
export default function RutaProtegida({ rol, children }) {
    const { session, perfil, cargando } = useAuth()

    if (cargando) {
        return (
            <main className="auth auth--centro">
                <p className="cmd" role="status">$ cargando...</p>
            </main>
        )
    }
    if (!session || !perfil) return <Navigate to="/login" replace />
    if (perfil.rol !== rol) return <Navigate to={rutaPorRol(perfil.rol)} replace />
    return children
}