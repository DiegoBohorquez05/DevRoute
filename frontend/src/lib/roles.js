// Ruta del dashboard de cada rol.
const RUTA_POR_ROL = {
    Estudiante: '/estudiante',
    Docente: '/docente',
    Administrador: '/admin',
}

export function rutaPorRol(rol) {
    return RUTA_POR_ROL[rol] ?? '/login'
}