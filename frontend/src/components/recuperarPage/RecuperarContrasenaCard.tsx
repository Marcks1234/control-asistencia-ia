"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Clock, RefreshCw } from "lucide-react";
import PasswordInput from "@/components/ui/PasswordInput";

const DURACION_DEFAULT_SEGUNDOS = 120;

function formatearTiempo(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos));
  const minutos = Math.floor(s / 60);
  const resto = s % 60;
  return `${String(minutos).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

export default function RecuperarContrasenaCard() {
  const router = useRouter();

  const [paso, setPaso] = useState<1 | 2>(1);
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");

  const [cargando, setCargando] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [exitoMensaje, setExitoMensaje] = useState<string | null>(null);
  const [codigoGeneradoAviso, setCodigoGeneradoAviso] = useState<string | null>(null);

  const [duracionTotal, setDuracionTotal] = useState<number>(DURACION_DEFAULT_SEGUNDOS);
  const [expiraEnTimestamp, setExpiraEnTimestamp] = useState<number | null>(null);
  const [segundosRestantes, setSegundosRestantes] = useState<number>(0);

  const codigoExpirado =
    paso === 2 && expiraEnTimestamp !== null && segundosRestantes <= 0;

  useEffect(() => {
    if (paso !== 2 || expiraEnTimestamp === null) return;

    const actualizarContador = () => {
      const restantes = Math.max(0, Math.ceil((expiraEnTimestamp - Date.now()) / 1000));
      setSegundosRestantes(restantes);
      return restantes;
    };

    const restantesInicial = actualizarContador();
    if (restantesInicial <= 0) return;

    const timer = setInterval(() => {
      if (actualizarContador() <= 0) {
        clearInterval(timer);
      }
    }, 250);

    return () => clearInterval(timer);
  }, [paso, expiraEnTimestamp]);

  const solicitarCodigo = async (esReenvio = false) => {
    setErrorMensaje(null);
    setExitoMensaje(null);
    setCodigoGeneradoAviso(null);
    if (esReenvio) {
      setReenviando(true);
    } else {
      setCargando(true);
    }

    try {
      const res = await fetch("/api/auth/recuperar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error || "No se pudo enviar el código de recuperación."
        );
      }

      const duracion =
        Number(data.data?.expiraEnSegundos) || DURACION_DEFAULT_SEGUNDOS;
      setDuracionTotal(duracion);
      setExpiraEnTimestamp(Date.now() + duracion * 1000);
      setSegundosRestantes(duracion);
      setCodigo("");
      const textoTiempo =
        duracion % 60 === 0
          ? `${duracion / 60} ${duracion / 60 === 1 ? "minuto" : "minutos"}`
          : `${duracion} segundos`;
      setExitoMensaje(
        esReenvio
          ? `Se envió un nuevo código. Tienes ${textoTiempo} para usarlo.`
          : data.mensaje
      );
      if (data.data?.codigoVerificacion) {
        setCodigoGeneradoAviso(data.data.codigoVerificacion);
      }
      setPaso(2);
    } catch (err: any) {
      setErrorMensaje(err.message || "Error al procesar la solicitud.");
    } finally {
      if (esReenvio) {
        setReenviando(false);
      } else {
        setCargando(false);
      }
    }
  };

  const manejarSolicitarCodigo = async (e: React.FormEvent) => {
    e.preventDefault();
    await solicitarCodigo(false);
  };

  const manejarRestablecer = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMensaje(null);
    setExitoMensaje(null);

    if (codigoExpirado) {
      setErrorMensaje("El código de verificación ha expirado. Solicita un nuevo código.");
      return;
    }

    if (nuevaPassword.length < 6) {
      setErrorMensaje("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (nuevaPassword !== confirmarPassword) {
      setErrorMensaje("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);
    try {
      const res = await fetch("/api/auth/restablecer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo,
          codigo,
          nuevaPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "No se pudo actualizar la contraseña.");
      }

      setExitoMensaje(data.mensaje);
      setTimeout(() => {
        router.push("/#login");
      }, 1500);
    } catch (err: any) {
      const msg = err.message || "Error al actualizar la contraseña.";
      if (msg.toLowerCase().includes("expirado")) {
        setSegundosRestantes(0);
        setExpiraEnTimestamp(Date.now());
      }
      setErrorMensaje(msg);
    } finally {
      setCargando(false);
    }
  };

  const porcentajeProgreso = codigoExpirado
    ? 0
    : Math.min(100, Math.max(0, (segundosRestantes / duracionTotal) * 100));
  const enAlerta = !codigoExpirado && segundosRestantes <= 15;

  return (
    <section className="flex flex-col md:flex-row max-w-6xl w-full mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 animate-fade-up">
      {/* PARTE IZQUIERDA: FORMULARIO */}
      <article className="p-5 sm:p-8 md:p-12 w-full md:w-1/2 flex flex-col justify-center bg-[#f8fafc]">
        <h2 className="text-2xl sm:text-3xl font-bold text-secundary leading-tight mb-2">
          Recuperar Contraseña
        </h2>
        <p className="text-xs text-gray-400 mb-6">
          {paso === 1
            ? "Ingresa tu correo registrado para recibir un código de verificación de 6 dígitos"
            : "Ingresa el código enviado a tu correo y define tu nueva contraseña"}
        </p>

        {errorMensaje && (
          <div className="mb-4 p-2.5 bg-red-50 border border-red-200 rounded-md text-xs text-red-600">
            {errorMensaje}
          </div>
        )}

        {exitoMensaje && (
          <div className="mb-4 p-2.5 bg-green-50 border border-green-200 rounded-md text-xs text-green-700">
            {exitoMensaje}
          </div>
        )}

        {codigoGeneradoAviso && paso === 2 && (
          <div className="mb-4 p-3 bg-white border border-gray-200 rounded-md text-xs text-gray-700">
            Código generado para tu cuenta:{" "}
            <span className="font-bold text-primary tracking-widest">
              {codigoGeneradoAviso}
            </span>
          </div>
        )}

        {paso === 1 ? (
          /* PASO 1: SOLICITAR CÓDIGO */
          <form onSubmit={manejarSolicitarCodigo} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-800">
                Correo Electrónico
              </label>
              <div className="py-1.5">
                <input
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="ejemplo@empresa.com"
                  required
                  className="w-full pl-3 pr-4 py-2 bg-white border border-gray-200 rounded-md text-sm text-gray-800 focus:outline-hidden focus:border-secundary transition shadow-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-primary text-white py-2.5 rounded-md font-bold text-sm mt-2 hover:opacity-90 transition shadow-sm cursor-pointer disabled:opacity-50"
            >
              {cargando
                ? "Enviando código por Gmail..."
                : "Enviar Código de Recuperación"}
            </button>
          </form>
        ) : (
          /* PASO 2: INGRESAR CÓDIGO Y NUEVA CONTRASEÑA */
          <form onSubmit={manejarRestablecer} className="space-y-4">
            <div
              data-testid="countdown-card"
              className={`rounded-lg border p-3 transition-colors ${
                codigoExpirado
                  ? "bg-red-50 border-red-200 text-red-700"
                  : enAlerta
                  ? "bg-amber-50 border-amber-200 text-amber-800"
                  : "bg-blue-50 border-blue-200 text-primary"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  {codigoExpirado ? (
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                  ) : (
                    <Clock
                      className={`w-4 h-4 shrink-0 ${
                        enAlerta ? "text-amber-600" : "text-secundary"
                      }`}
                    />
                  )}
                  <span>
                    {codigoExpirado
                      ? "Código expirado"
                      : enAlerta
                      ? "¡Quedan pocos segundos!"
                      : "Código válido por"}
                  </span>
                </div>
                <span
                  data-testid="countdown-timer"
                  className={`font-mono tabular-nums text-xs font-bold px-2 py-0.5 rounded ${
                    codigoExpirado
                      ? "bg-red-100 text-red-700"
                      : enAlerta
                      ? "bg-amber-100 text-amber-800"
                      : "bg-white text-primary border border-blue-200"
                  }`}
                >
                  {formatearTiempo(segundosRestantes)}
                </span>
              </div>

              <div className="mt-2 h-1.5 w-full rounded-full bg-white/80 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    codigoExpirado
                      ? "bg-red-500"
                      : enAlerta
                      ? "bg-amber-500"
                      : "bg-secundary"
                  }`}
                  style={{ width: `${porcentajeProgreso}%` }}
                />
              </div>

              {codigoExpirado && (
                <div className="mt-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <p className="text-[11px] leading-snug">
                    El código ha expirado. Solicita uno nuevo para continuar.
                  </p>
                  <button
                    type="button"
                    disabled={reenviando || cargando}
                    onClick={() => solicitarCodigo(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${reenviando ? "animate-spin" : ""}`} />
                    {reenviando ? "Reenviando..." : "Reenviar nuevo código"}
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-gray-800">
                Código de Verificación (6 dígitos)
              </label>
              <div className="py-1.5">
                <input
                  type="text"
                  maxLength={6}
                  value={codigo}
                  onChange={(e) =>
                    setCodigo(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="123456"
                  required
                  className="w-full pl-3 pr-4 py-2 bg-white border border-gray-200 rounded-md text-sm text-gray-800 tracking-widest font-bold focus:outline-hidden focus:border-secundary transition shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-800">
                Nueva Contraseña
              </label>
              <div className="py-1.5">
                <PasswordInput
                  value={nuevaPassword}
                  onChange={(e) => setNuevaPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-800">
                Confirmar Nueva Contraseña
              </label>
              <div className="py-1.5">
                <PasswordInput
                  value={confirmarPassword}
                  onChange={(e) => setConfirmarPassword(e.target.value)}
                  placeholder="Repite tu nueva contraseña"
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando || reenviando || codigoExpirado}
              className="w-full bg-primary text-white py-2.5 rounded-md font-bold text-sm mt-2 hover:opacity-90 transition shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cargando
                ? "Actualizando contraseña..."
                : "Actualizar Contraseña"}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {!codigoExpirado && (
                <button
                  type="button"
                  disabled={reenviando || cargando}
                  onClick={() => solicitarCodigo(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-secundary hover:underline cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${reenviando ? "animate-spin" : ""}`} />
                  {reenviando ? "Reenviando..." : "Reenviar nuevo código"}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setPaso(1);
                  setExpiraEnTimestamp(null);
                  setSegundosRestantes(0);
                  setCodigo("");
                  setErrorMensaje(null);
                  setExitoMensaje(null);
                  setCodigoGeneradoAviso(null);
                }}
                className="text-xs text-gray-500 hover:underline cursor-pointer ml-auto"
              >
                Cambiar correo electrónico
              </button>
            </div>
          </form>
        )}

        <p className="text-xs text-gray-500 text-center mt-6">
          ¿Recordaste tu contraseña?{" "}
          <Link
            href="/#login"
            className="font-bold text-secundary hover:underline"
          >
            Regresar al inicio de sesión
          </Link>
        </p>
      </article>

      {/* PARTE DERECHA: BANNER INFORMATIVO */}
      <article className="p-6 sm:p-8 md:p-16 bg-primary w-full md:w-1/2 flex flex-col justify-center space-y-4 text-white">
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
          Seguridad y <br />
          Recuperación <br />
          Protegida
        </h2>
        <p className="text-gray-300 text-sm leading-relaxed max-w-sm">
          Enviamos un código temporal válido por 2 minutos a tu correo electrónico para verificar tu identidad y restablecer tu acceso de forma segura.
        </p>
      </article>
    </section>
  );
}

