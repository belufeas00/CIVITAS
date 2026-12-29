import { useQuery } from "@tanstack/react-query";
import { signOut } from "firebase/auth";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { apiClient } from "../lib/apiClient";
import { auth } from "../lib/firebase";
import { SECCIONES, type Enlace } from "../lib/secciones";
import { useAppSelector } from "../store/hooks";
import { Bandera } from "./Bandera";
import { Icono } from "./Icono";

export function Layout() {
  const { status, perfil } = useAppSelector((s) => s.auth);
  const { pathname } = useLocation();
  const [abiertoEn, setAbiertoEn] = useState<string | null>(null);
  const abierto = abiertoEn === pathname;
  const botonMenu = useRef<HTMLButtonElement>(null);
  const botonCerrar = useRef<HTMLButtonElement>(null);
  const conSesion = status === "listo" && !!perfil;
  const { data: noLeidas } = useQuery({
    queryKey: ["notificaciones-no-leidas"],
    queryFn: () => apiClient.contarNotificacionesNoLeidas(),
    enabled: conSesion,
    refetchInterval: 60_000,
    throwOnError: false,
  });
  const cantidad = noLeidas?.noLeidas ?? 0;

  function cerrar() {
    setAbiertoEn(null);
    botonMenu.current?.focus();
  }

  useEffect(() => {
    if (!abierto) return;
    botonCerrar.current?.focus();
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar();
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierto]);

  const secciones = conSesion
    ? [
        ...SECCIONES,
        {
          titulo: "Mi cuenta",
          enlaces: [
            { a: "/favoritos", texto: "Favoritos", icono: "favoritos" },
            { a: "/perfil", texto: "Mi perfil", icono: "perfil" },
            ...(perfil.rol === "ADMIN" ? [{ a: "/admin", texto: "Administración", icono: "admin" }] : []),
          ] as Enlace[],
        },
      ]
    : SECCIONES;

  return (
    <div className="app-shell">
      <ScrollRestoration />
      <header className="app-header">
        <Link to="/" className="marca">
          <Bandera />
          CIVITAS
        </Link>
        <div className="app-header__acciones">
          <NavLink to="/" end className="enlace-header enlace-header--inicio">
            <Icono nombre="inicio" />
            Home
          </NavLink>
          <NavLink to="/buscar" className="enlace-header" aria-label="Buscar en CIVITAS">
            <Icono nombre="buscar" />
            <span className="enlace-header__texto">Buscar</span>
          </NavLink>
          {conSesion ? (
            <>
              <Link
                to="/notificaciones"
                className="enlace-header campana"
                aria-label={cantidad > 0 ? `Notificaciones, ${cantidad} sin leer` : "Notificaciones"}
              >
                <Icono nombre="notificaciones" />
                {cantidad > 0 && <span className="campana__contador">{cantidad}</span>}
              </Link>
              <Link to="/perfil" className="enlace-header usuario-chip">
                {perfil.nombre}
              </Link>
            </>
          ) : status === "sin-verificar" ? (
            <Link to="/verificar-email" className="boton boton--primario">
              Confirmar email
            </Link>
          ) : status === "sin-perfil" ? (
            <Link to="/completar-perfil" className="boton boton--primario">
              Completar perfil
            </Link>
          ) : (
            <Link to="/login" className="boton boton--primario">
              Ingresar
            </Link>
          )}
          <button
            ref={botonMenu}
            type="button"
            className="boton-menu"
            aria-label="Abrir menú"
            aria-expanded={abierto}
            aria-controls="menu-lateral"
            onClick={() => setAbiertoEn(pathname)}
          >
            <Icono nombre="menu" tamano={24} />
          </button>
        </div>
      </header>

      <div className="app-cuerpo">
        <main className="app-main">
          {status === "sin-perfil" && pathname !== "/completar-perfil" && (
            <p className="aviso-banca aviso-banca--historica">
              Te falta completar tu perfil para usar el test de afinidad y los favoritos.{" "}
              <Link to="/completar-perfil">Completarlo ahora</Link>
            </p>
          )}
          <Outlet />
        </main>

        {abierto && <div className="menu-fondo" onClick={cerrar} />}
        <aside id="menu-lateral" className={`menu-lateral ${abierto ? "menu-lateral--abierto" : ""}`}>
          <button ref={botonCerrar} type="button" className="boton-menu" aria-label="Cerrar menú" onClick={cerrar}>
            <Icono nombre="cerrar" tamano={24} />
          </button>
          <nav aria-label="Secciones">
            {secciones.map((s) => (
              <section key={s.titulo}>
                <h2>{s.titulo}</h2>
                {s.enlaces.map((e) => (
                  <NavLink key={e.a} to={e.a} className="menu-lateral__enlace" onClick={() => setAbiertoEn(null)}>
                    <Icono nombre={e.icono} />
                    {e.texto}
                  </NavLink>
                ))}
              </section>
            ))}
            {conSesion && (
              <button type="button" className="menu-lateral__enlace" onClick={() => auth && signOut(auth)}>
                <Icono nombre="salir" />
                Cerrar sesión
              </button>
            )}
          </nav>
        </aside>
      </div>

      <footer className="pie">
        <p>CIVITAS es un proyecto académico. No es un sitio oficial del Estado.</p>
        <nav aria-label="Sobre CIVITAS">
          <Link to="/transparencia">De dónde salen los datos</Link>
          <Link to="/reclamos">Quejas y sugerencias</Link>
        </nav>
      </footer>
    </div>
  );
}
