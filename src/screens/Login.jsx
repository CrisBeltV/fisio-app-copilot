import { useState } from "react";
import { supabase } from "../supabase";

export default function Login() {
  const [modo, setModo] = useState("entrar"); // "entrar" | "crear"
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError(""); setAviso(""); setCargando(true);
    const { data, error } =
      modo === "crear"
        ? await supabase.auth.signUp({ email: correo, password: clave })
        : await supabase.auth.signInWithPassword({ email: correo, password: clave });
    setCargando(false);
    if (error) return setError(error.message);
    // Si "Confirm email" está activo en Supabase, signUp no devuelve sesión hasta confirmar.
    if (modo === "crear" && !data.session) setAviso("Revisa tu correo para confirmar la cuenta y luego entra.");
  }

  return (
    <div className="pantalla centrado" style={{ textAlign: "left" }}>
      <h2 style={{ textAlign: "center" }}>FisioCasa</h2>
      <p className="suave" style={{ textAlign: "center" }}>{modo === "entrar" ? "Entra a tu cuenta" : "Crea tu cuenta"} · demo con datos inventados</p>
      <form onSubmit={enviar}>
        <label className="campo"><span>Correo</span><input required type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" /></label>
        <label className="campo"><span>Contraseña (mínimo 6)</span><input required type="password" minLength={6} value={clave} onChange={(e) => setClave(e.target.value)} autoComplete={modo === "crear" ? "new-password" : "current-password"} /></label>
        {error && <p className="error">{error}</p>}
        {aviso && <p className="exito">{aviso}</p>}
        <button className="btn" disabled={cargando}>{cargando ? "…" : modo === "entrar" ? "Entrar" : "Crear cuenta"}</button>
      </form>
      <p style={{ textAlign: "center" }}>
        <button className="btn claro chico" onClick={() => { setModo(modo === "entrar" ? "crear" : "entrar"); setError(""); setAviso(""); }}>
          {modo === "entrar" ? "No tengo cuenta" : "Ya tengo cuenta"}
        </button>
      </p>
    </div>
  );
}
