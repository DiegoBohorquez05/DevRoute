// Menú lateral de cada rol. El primer elemento es el inicio del dashboard.
export const NAVEGACION = {
    Estudiante: [
        { ruta: '/estudiante', etiqueta: 'Inicio' },
        { ruta: '/estudiante/cuestionarios', etiqueta: 'Cuestionarios' },
        { ruta: '/estudiante/mi-ruta', etiqueta: 'Mi ruta' },
    ],
    Docente: [
        { ruta: '/docente', etiqueta: 'Rutas de mi área' },
        { ruta: '/docente/estudiantes', etiqueta: 'Estudiantes' },
    ],
    Administrador: [
        { ruta: '/admin', etiqueta: 'Gestión de usuarios' },
        { ruta: '/admin/rutas', etiqueta: 'Rutas de aprendizaje' },
    ],
}