const pasos = [
    { titulo: 'Regístrate', texto: 'Crea tu cuenta con tu correo institucional.' },
    { titulo: 'Elige tu camino', texto: 'Ve directo a una ruta o pide una recomendación.' },
    { titulo: 'Resuelve los cuestionarios', texto: 'Presaberes y gustos, a tu ritmo.' },
    { titulo: 'Recibe tu ruta', texto: 'Perfil, ruta sugerida y reporte explicativo.' },
]

export default function ComoFunciona() {
    return (
        <section id="como-funciona" className="seccion">
            <p className="cmd">$ devroute --como-funciona</p>
            <h2 className="seccion__titulo">Cómo funciona</h2>
            <ol className="grid grid--4 pasos">
                {pasos.map((p, i) => (
                    <li key={p.titulo} className="card paso">
                        <span className="paso__num">{i + 1}</span>
                        <h3>{p.titulo}</h3>
                        <p>{p.texto}</p>
                    </li>
                ))}
            </ol>
        </section>
    )
}