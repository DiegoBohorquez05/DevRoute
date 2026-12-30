import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth.js'
import { NAVEGACION } from '../../lib/navegacion.js'
import './dashboard.css'

// Estructura común de los tres dashboards: barra lateral + contenido.
export default function DashboardLayout() {
    const { perfil, cerrarSesion } = useAuth()
    const { pathname } = useLocation()
    const [menuAbierto, setMenuAbierto] = useState(false)
    const [ubicacionAbierta, setUbicacionAbierta] = useState(true)

    const items = NAVEGACION[perfil.rol] ?? []
    const [inicio, ...resto] = items

    // Sección actual = la ruta más específica que coincide con la dirección.
    const actual = items
        .filter((i) => pathname === i.ruta || pathname.startsWith(`${i.ruta}/`))
        .sort((a, b) => b.ruta.length - a.ruta.length)[0]

    const enlace = (item, exacto) => (
        <NavLink
            key={item.ruta}
            to={item.ruta}
            end={exacto}
            className={({ isActive }) => `dash__enlace${isActive ? ' dash__enlace--activo' : ''}`}
            onClick={() => setMenuAbierto(false)}
        >
            {item.etiqueta}
        </NavLink>
    )

    return (
        <div className="dash">
            <aside className={`dash__lateral${menuAbierto ? ' dash__lateral--abierto' : ''}`}>
                <div className="dash__cabecera">
                    <Link to={inicio?.ruta ?? '/'} className="logo">&gt;_ DevRoute</Link>
                    <button
                        type="button"
                        className="dash__menu-btn"
                        aria-expanded={menuAbierto}
                        aria-controls="dash-menu"
                        onClick={() => setMenuAbierto((v) => !v)}
                    >
                        Menú
                    </button>
                </div>

                <div id="dash-menu" className="dash__plegable">
                    <nav aria-label="Navegación principal" className="dash__nav">
                        {inicio && enlace(inicio, true)}

                        <div className="dash__ubicacion">
                            <button
                                type="button"
                                className="dash__ubicacion-btn"
                                aria-expanded={ubicacionAbierta}
                                aria-controls="dash-ubicacion"
                                onClick={() => setUbicacionAbierta((v) => !v)}
                            >
                                <span>Ubicación</span>
                                <span aria-hidden="true">{ubicacionAbierta ? '▾' : '▸'}</span>
                            </button>
                            {ubicacionAbierta && (
                                <div id="dash-ubicacion" className="dash__migas">
                                    <span>{perfil.rol}</span>
                                    <span className="dash__migas-actual">└ {actual?.etiqueta}</span>
                                </div>
                            )}
                        </div>

                        {resto.map((item) => enlace(item, false))}
                    </nav>

                    <button type="button" className="dash__salir" onClick={cerrarSesion}>
                        Cerrar sesión
                    </button>
                </div>
            </aside>

            <main className="dash__main">
                <Outlet />
            </main>
        </div>
    )
}