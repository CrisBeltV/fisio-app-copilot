import { useEffect, useState } from "react";
import { configurado, supabase } from "./supabase";
import Login from "./screens/Login";
import Ejercicios from "./screens/Ejercicios";
import Terapeutas from "./screens/Terapeutas";
import MisCitas from "./screens/MisCitas";
import Chat from "./screens/Chat";

const TABS = [
  { id: "ejercicios", etiqueta: "Ejercicios", icono: "🏃" },
  { id: "chat", etiqueta: "Chat", icono: "💬" },
  { id: "terapeutas", etiqueta: "Agendar", icono: "📅" },
  { id: "citas", etiqueta: "Mis citas", icono: "🗂️" },
];

export default function App() {
  const [tab, setTab] = useState("ejercicios");
  const [sesion, setSesion] = useState(undefined); // undefined = cargando, null = sin sesión

  useEffect(() => {
    if (!configurado) return;
    supabase.auth.getSession().then(({ data }) => setSesion(data.session));
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => setSesion(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!configurado)
    return (
      <div className="pantalla centrado">
        <h2>Falta configurar</h2>
        <p>Crea el archivo <code>.env.local</code> (copia <code>.env.example</code>) y pon tu <code>VITE_SUPABASE_ANON_KEY</code> (la clave publishable). Luego reinicia <code>npm run dev</code>.</p>
      </div>
    );
  if (sesion === undefined) return <div className="pantalla centrado">Cargando…</div>;
  if (!sesion) return <Login />;

  return (
    <div className="app">
      <header className="barra">
        <strong>FisioCasa</strong>
        <span className="suave">
          {sesion.user.email}{" "}
          <button className="chip" style={{ padding: "2px 8px", fontSize: 12 }} onClick={() => supabase.auth.signOut()}>Salir</button>
        </span>
      </header>
      <main className="pantalla">
        {tab === "ejercicios" && <Ejercicios />}
        {/* El Chat se queda montado (solo se oculta) para no perder la conversación al cambiar de pestaña. */}
        <div hidden={tab !== "chat"}><Chat /></div>
        {tab === "terapeutas" && <Terapeutas correo={sesion.user.email} alAgendar={() => setTab("citas")} />}
        {tab === "citas" && <MisCitas />}
      </main>
      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? "activa" : ""} onClick={() => setTab(t.id)}>
            <span>{t.icono}</span>
            <small>{t.etiqueta}</small>
          </button>
        ))}
      </nav>
    </div>
  );
}
