import { Link } from 'react-router-dom'

// Marcador temporal: la vista de registro se maqueta en el siguiente paso.
export default function Registro() {
    return (
        <main style={{ padding: '3rem 2rem' }}>
            <p>$ registro · próximamente</p>
            <Link to="/" className="btn btn--outline" style={{ marginTop: '1.5rem' }}>Volver al inicio</Link>
        </main>
    )
}