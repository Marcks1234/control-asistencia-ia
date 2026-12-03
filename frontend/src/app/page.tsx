import Link from "next/link";
import Features from "@/components/homePage/Features";
import LoginCard from "@/components/homePage/LoginCard";
import Prices from "@/components/homePage/Prices";
import Footer from "@/components/homePage/Footer";
import NavBar from "@/components/homePage/NavBar";

export default function MainPage() {
  return (
    <div className="overflow-x-hidden">
      <NavBar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <section className="mt-4 sm:mt-8 text-center max-w-3xl mx-auto space-y-3">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900 animate-fade-up">
            Control de asistencia{" "}
            <span className="block text-secundary">Sin complicaciones</span>
          </h1>
          <p className="text-base sm:text-lg text-gray-600 mt-4 animate-fade-up delay-75">
            Registra entradas, salidas y ausencias de tu equipo en tiempo real mediante{" "}
            <span className="hidden sm:inline"><br /></span>
            reconocimiento facial con IA
          </p>
          <p className="text-sm sm:text-base text-gray-500 mt-2 animate-fade-up delay-150">
            Sin hoja de cálculo, sin errores, sin excusas.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-3 animate-fade-up delay-225">
            <Link href="/registro" className="btn-home-page-primary w-full sm:w-auto text-center">
              Probar gratis 14 Dias
            </Link>
            <Link href="/#Precios" className="btn-home-page-secundary w-full sm:w-auto text-center">
              Ver Precios
            </Link>
          </div>
        </section>
        <Features />
        <LoginCard />
        <Prices />
      </main>
      <Footer />
    </div>
  );
}
