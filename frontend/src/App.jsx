import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import PanelProvisional from './pages/PanelProvisional.jsx'
import RutaProtegida from './components/RutaProtegida.jsx'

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
                        <PanelProvisional titulo="Dashboard del estudiante" />
                    </RutaProtegida>
                }
            />
            <Route
                path="/docente"
                element={
                    <RutaProtegida rol="Docente">
                        <PanelProvisional titulo="Dashboard del docente" />
                    </RutaProtegida>
                }
            />
            <Route
                path="/admin"
                element={
                    <RutaProtegida rol="Administrador">
                        <PanelProvisional titulo="Dashboard del administrador" />
                    </RutaProtegida>
                }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}