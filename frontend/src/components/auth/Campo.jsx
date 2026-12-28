// Campo de formulario accesible: etiqueta, ayuda opcional y mensaje de error.
export default function Campo({ id, etiqueta, ayuda, error, ...props }) {
    const descritoPor = []
    if (ayuda) descritoPor.push(`${id}-ayuda`)
    if (error) descritoPor.push(`${id}-error`)

    return (
        <div className="campo">
            <label htmlFor={id}>{etiqueta}</label>
            <input
                id={id}
                name={id}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={descritoPor.length ? descritoPor.join(' ') : undefined}
                {...props}
            />
            {ayuda && <p id={`${id}-ayuda`} className="campo__ayuda">{ayuda}</p>}
            {error && <p id={`${id}-error`} className="campo__error" role="alert">{error}</p>}
        </div>
    )
}