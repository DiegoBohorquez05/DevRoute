import { useAuth } from '../context/useAuth.js'

// Marcador de las vistas que se construyen en los siguientes pasos.
export default function EnConstruccion({ comando, titulo, saludar = false }) {
    const { perfil } = useAuth()
    return (
        <>
            <p className="cmd">$ {saludar ? `bienvenido, ${perfil.nombre}` : comando}</p>
            <h1 className="dash-titulo">{titulo}</h1>
            <p className="dash-aviso">Vista en construcción: aquí irá el diseño del mockup.</p>
        </>
    )
}