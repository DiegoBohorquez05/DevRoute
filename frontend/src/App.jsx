import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import EnConstruccion from './pages/EnConstruccion.jsx'
import GestionUsuarios from './pages/admin/GestionUsuarios.jsx'
import RutaProtegida from './components/RutaProtegida.jsx'
import DashboardLayout from './components/dashboard/DashboardLayout.jsx'

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />

            <Route
                path="/estudiante"
                element={
                    <RutaProtegida rol="Estudiante">
                        <DashboardLayout />
                    </RutaProtegida>
                }
            >
                <Route index element={<EnConstruccion saludar titulo="Inicio" />} />
                <Route path="cuestionarios" element={<EnConstruccion comando="cuestionarios" titulo="Cuestionarios" />} />
                <Route path="mi-ruta" element={<EnConstruccion comando="mi-ruta --activa" titulo="Mi ruta" />} />
            </Route>

            <Route
                path="/docente"
                element={
                    <RutaProtegida rol="Docente">
                        <DashboardLayout />
                    </RutaProtegida>
                }
            >
                <Route index element={<EnConstruccion comando="docente --rutas" titulo="Rutas de mi área" />} />
                <Route path="estudiantes" element={<EnConstruccion comando="docente --estudiantes" titulo="Estudiantes" />} />
            </Route>

            <Route
                path="/admin"
                element={
                    <RutaProtegida rol="Administrador">
                        <DashboardLayout />
                    </RutaProtegida>
                }
            >
                <Route index element={<GestionUsuarios />} />
                <Route path="rutas" element={<EnConstruccion comando="admin --rutas" titulo="Rutas de aprendizaje" />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}