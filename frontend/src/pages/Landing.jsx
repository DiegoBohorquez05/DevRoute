import Navbar from '../components/landing/Navbar.jsx'
import Hero from '../components/landing/Hero.jsx'
import Funcionalidades from '../components/landing/Funcionalidades.jsx'
import ComoFunciona from '../components/landing/ComoFunciona.jsx'
import Roles from '../components/landing/Roles.jsx'
import Faq from '../components/landing/Faq.jsx'
import CtaFinal from '../components/landing/CtaFinal.jsx'
import '../components/landing/landing.css'

export default function Landing() {
    return (
        <>
            <Navbar />
            <main className="landing">
                <Hero />
                <Funcionalidades />
                <ComoFunciona />
                <Roles />
                <Faq />
                <CtaFinal />
            </main>
        </>
    )
}