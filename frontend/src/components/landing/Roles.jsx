const roles = [
    {
        nombre: 'Estudiante',
        items: ['Resuelve los cuestionarios', 'Consulta resultados, afinidades y reporte', 'Elige o cambia su ruta'],
    },
    {
        nombre: 'Docente',
        items: ['Ve las rutas de su área', 'Modifica pasos y su contenido', 'Consulta resultados de estudiantes'],
    },
    {
        nombre: 'Administrador',
        items: ['Gestiona usuarios y roles', 'Crea cuentas de docentes', 'Consulta las rutas de aprendizaje'],
    },
]

export default function Roles() {
    return (
        <section id="roles" className="seccion">
            <p className="cmd">$ devroute --roles</p>
            <h2 className="seccion__titulo">Una plataforma, tres roles</h2>
            <div className="grid grid--3">
                {roles.map((r) => (
                    <article key={r.nombre} className="card">
                        <h3 className="card__rol">{r.nombre}</h3>
                        <ul className="lista-cmd">
                            {r.items.map((it) => (
                                <li key={it}>{it}</li>
                            ))}
                        </ul>
                    </article>
                ))}
            </div>
        </section>
    )
}