import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase.js'
import { useAuth } from '../../context/useAuth.js'

const COLUMNAS =
    'id_usuario, nombre, correo, activo, id_rol, roles ( nombre ), areas_docentes ( areas_conocimiento ( nombre ) )'

const FILTROS = [
    { id: 'todos', etiqueta: 'Todos' },
    { id: 'Estudiante', etiqueta: 'Estudiantes' },
    { id: 'Docente', etiqueta: 'Docentes' },
    { id: 'Administrador', etiqueta: 'Administradores' },
]

const sinTildes = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function areasDe(usuario) {
    return (usuario.areas_docentes ?? [])
        .map((a) => a.areas_conocimiento?.nombre)
        .filter(Boolean)
        .join(', ')
}

export default function GestionUsuarios() {
    const { session } = useAuth()
    const miId = session?.user?.id

    const [usuarios, setUsuarios] = useState([])
    const [roles, setRoles] = useState([])
    const [estado, setEstado] = useState('cargando') // cargando | listo | error
    const [intento, setIntento] = useState(0)
    const [filtro, setFiltro] = useState('todos')
    const [busqueda, setBusqueda] = useState('')
    const [seleccion, setSeleccion] = useState({}) // id_usuario -> id_rol elegido sin guardar
    const [ocupado, setOcupado] = useState(null)
    const [aviso, setAviso] = useState(null) // { tipo: 'ok' | 'error', texto }

    useEffect(() => {
        let vigente = true
        Promise.all([
            supabase.from('usuarios').select(COLUMNAS).order('nombre'),
            supabase.from('roles').select('id_rol, nombre').order('id_rol'),
        ]).then(([u, r]) => {
            if (!vigente) return
            if (u.error || r.error) {
                setEstado('error')
                return
            }
            setUsuarios(u.data)
            setRoles(r.data)
            setEstado('listo')
        })
        return () => {
            vigente = false
        }
    }, [intento])

    const visibles = useMemo(() => {
        const q = sinTildes(busqueda.trim())
        return usuarios.filter(
            (u) =>
                (filtro === 'todos' || u.roles?.nombre === filtro) &&
                (!q || sinTildes(u.nombre).includes(q) || sinTildes(u.correo).includes(q)),
        )
    }, [usuarios, filtro, busqueda])

    async function actualizar(usuario, cambios, mensaje) {
        setOcupado(usuario.id_usuario)
        setAviso(null)
        const { data, error } = await supabase
            .from('usuarios')
            .update(cambios)
            .eq('id_usuario', usuario.id_usuario)
            .select(COLUMNAS)
            .single()
        setOcupado(null)
        if (error) {
            setAviso({ tipo: 'error', texto: `No se pudo actualizar a ${usuario.nombre}. Inténtalo de nuevo.` })
            return
        }
        setUsuarios((previos) => previos.map((u) => (u.id_usuario === data.id_usuario ? data : u)))
        setSeleccion((previa) => {
            const nueva = { ...previa }
            delete nueva[usuario.id_usuario]
            return nueva
        })
        setAviso({ tipo: 'ok', texto: mensaje(data) })
    }

    const guardarRol = (usuario) =>
        actualizar(
            usuario,
            { id_rol: Number(seleccion[usuario.id_usuario]) },
            (d) => `Rol de ${d.nombre} actualizado a ${d.roles.nombre}. Al iniciar sesión verá su nuevo dashboard.`,
        )

    const alternarEstado = (usuario) =>
        actualizar(
            usuario,
            { activo: !usuario.activo },
            (d) => `${d.nombre} fue ${d.activo ? 'habilitado' : 'deshabilitado'}.`,
        )

    return (
        <>
            <p className="cmd">$ admin --usuarios</p>
            <h1 className="dash-titulo">Gestión de <span className="acento">usuarios</span></h1>

            <div className="barra-filtros">
                <input
                    type="search"
                    className="entrada"
                    placeholder="Buscar usuario..."
                    aria-label="Buscar usuario por nombre o correo"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
                {FILTROS.map((f) => (
                    <button
                        key={f.id}
                        type="button"
                        className="chip"
                        aria-pressed={filtro === f.id}
                        onClick={() => setFiltro(f.id)}
                    >
                        {f.etiqueta}
                    </button>
                ))}
            </div>

            <div aria-live="polite">
                {aviso && (
                    <p className={`dash-mensaje dash-mensaje--${aviso.tipo}`}>{aviso.texto}</p>
                )}
            </div>

            <div className="usuarios-layout">
                <div className="tabla-panel">
                    {estado === 'cargando' && <p className="tabla__vacio" role="status">$ cargando usuarios...</p>}
                    {estado === 'error' && (
                        <p className="tabla__vacio" role="alert">
                            No se pudieron cargar los usuarios.{' '}
                            <button
                                type="button"
                                className="chip"
                                onClick={() => {
                                    setEstado('cargando')
                                    setIntento((n) => n + 1)
                                }}
                            >
                                Reintentar
                            </button>
                        </p>
                    )}
                    {estado === 'listo' && (
                        <table className="tabla">
                            <thead>
                            <tr>
                                <th scope="col">Usuario</th>
                                <th scope="col">Rol</th>
                                <th scope="col">Área de conocimiento</th>
                                <th scope="col">Estado</th>
                                <th scope="col">Acciones</th>
                            </tr>
                            </thead>
                            <tbody>
                            {visibles.map((u) => {
                                const esYo = u.id_usuario === miId
                                const rolElegido = seleccion[u.id_usuario] ?? u.id_rol
                                const hayCambio = Number(rolElegido) !== u.id_rol
                                const enCurso = ocupado === u.id_usuario
                                return (
                                    <tr key={u.id_usuario}>
                                        <td>
                                            <span className="tabla__nombre">{u.nombre}{esYo ? ' (tú)' : ''}</span>
                                            <span className="tabla__correo">{u.correo}</span>
                                        </td>
                                        <td>
                                            <select
                                                className="entrada"
                                                aria-label={`Rol de ${u.nombre}`}
                                                value={rolElegido}
                                                disabled={esYo || enCurso}
                                                onChange={(e) =>
                                                    setSeleccion((previa) => ({ ...previa, [u.id_usuario]: e.target.value }))
                                                }
                                            >
                                                {roles.map((r) => (
                                                    <option key={r.id_rol} value={r.id_rol}>{r.nombre}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td>{u.roles?.nombre === 'Docente' ? areasDe(u) || 'Sin asignar' : '—'}</td>
                                        <td>{u.activo ? 'Activo' : 'Inactivo'}</td>
                                        <td>
                                            <div className="tabla__acciones">
                                                <button
                                                    type="button"
                                                    className="btn btn--outline btn--sm"
                                                    disabled={esYo || enCurso || !hayCambio}
                                                    onClick={() => guardarRol(u)}
                                                >
                                                    Guardar rol
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`btn btn--sm ${u.activo ? 'btn--outline' : 'btn--primary'}`}
                                                    disabled={esYo || enCurso}
                                                    title={esYo ? 'No puedes modificar tu propia cuenta' : undefined}
                                                    onClick={() => alternarEstado(u)}
                                                >
                                                    {u.activo ? 'Deshabilitar' : 'Habilitar'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                            </tbody>
                        </table>
                    )}
                    {estado === 'listo' && visibles.length === 0 && (
                        <p className="tabla__vacio">No hay usuarios que coincidan con la búsqueda.</p>
                    )}
                </div>

                <aside className="panel-crear" aria-labelledby="crear-docente">
                    <h2 id="crear-docente">Crear docente</h2>
                    <form onSubmit={(e) => e.preventDefault()}>
                        <fieldset disabled>
                            <label htmlFor="docente-nombre">Nombre</label>
                            <input id="docente-nombre" className="entrada" type="text" placeholder="Nombre completo" />
                            <label htmlFor="docente-correo">Correo</label>
                            <input id="docente-correo" className="entrada" type="email" placeholder="docente@correo.uts.edu.co" />
                            <label htmlFor="docente-clave">Contraseña inicial</label>
                            <input id="docente-clave" className="entrada" type="password" placeholder="••••••••" />
                            <label htmlFor="docente-area">Área de conocimiento</label>
                            <select id="docente-area" className="entrada" defaultValue="">
                                <option value="">[Seleccionar del listado]</option>
                            </select>
                            <button type="submit" className="btn btn--primary btn--block">Crear docente</button>
                        </fieldset>
                    </form>
                    <p className="dash-aviso" style={{ marginTop: '0.9rem' }}>
                        Se activa en el siguiente paso: crear cuentas necesita el backend.
                    </p>
                </aside>
            </div>

            <p className="dash-nota">
                Los usuarios no se eliminan: se deshabilitan y conservan su historial. Al cambiar el rol,
                el usuario accede a su nuevo dashboard.
            </p>
        </>
    )
}