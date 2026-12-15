import { useEffect, useState } from "react";
import { supabase } from "../supabase";

const dia = (iso) => new Date(iso).toLocaleDateString("es-CO", { weekday: "short", day: "numeric", month: "short", timeZone: "America/Bogota" });
const hora = (iso) => new Date(iso).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit", timeZone: "America/Bogota" });

export default function Terapeutas({ alAgendar, correo = "" }) {
  const [lista, setLista] = useState([]);
  const [sel, setSel] = useState(null);
  const [horarios, setHorarios] = useState([]);
  const [horario, setHorario] = useState(null);
  const [form, setForm] = useState({ nombre: "", celular: "", correo, motivo: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    supabase.from("terapeutas").select("*").order("id").then(({ data, error }) => (error ? setError(error.message) : setLista(data)));
  }, []);

  useEffect(() => {
    if (!sel) return;
    setHorario(null);
    supabase.from("horarios").select("id,inicio").eq("terapeuta_id", sel.id).eq("libre", true)
      .gt("inicio", new Date().toISOString()).order("inicio").limit(60)
      .then(({ data, error }) => (error ? setError(error.message) : setHorarios(data)));
  }, [sel]);

  const porDia = horarios.reduce((acc, h) => { (acc[dia(h.inicio)] ||= []).push(h); return acc; }, {});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function agendar(e) {
    e.preventDefault();
    setError(""); setEnviando(true);
    const { error } = await supabase.rpc("agendar_cita", {
      p_horario: horario, p_nombre: form.nombre, p_celular: form.celular, p_correo: form.correo, p_motivo: form.motivo || null,
    });
    setEnviando(false);
    if (error) return setError(error.message);
    alAgendar();
  }

  if (!sel)
    return (
      <>
        <h2>Elige un terapeuta</h2>
        {error && <p className="error">{error}</p>}
        {lista.map((t) => (
          <div key={t.id} className="tarjeta clic" onClick={() => setSel(t)}>
            <h3>{t.nombre}</h3>
            <span className="etiqueta">{t.especialidad}</span>
            <p className="suave" style={{ margin: "6px 0 0" }}>{t.bio}</p>
            <small className="suave">{t.ciudad} · {t.modalidad}</small>
          </div>
        ))}
      </>
    );

  return (
    <>
      <button className="btn claro chico" onClick={() => setSel(null)}>← Terapeutas</button>
      <h2 style={{ marginTop: 12 }}>{sel.nombre}</h2>
      <p className="suave">{sel.especialidad} · {sel.ciudad} · {sel.modalidad}</p>
      <h3>Horarios disponibles</h3>
      {Object.keys(porDia).length === 0 && <p className="suave">No hay horarios libres.</p>}
      {Object.entries(porDia).map(([d, hs]) => (
        <div key={d}>
          <b style={{ textTransform: "capitalize" }}>{d}</b>
          <div className="horas">
            {hs.map((h) => (
              <button key={h.id} className={"hora" + (horario === h.id ? " activa" : "")} onClick={() => setHorario(h.id)}>{hora(h.inicio)}</button>
            ))}
          </div>
        </div>
      ))}
      {horario && (
        <form onSubmit={agendar}>
          <h3>Tus datos</h3>
          <p className="suave" style={{ fontSize: 12 }}>Es una demo: usa datos inventados.</p>
          <label className="campo"><span>Nombre</span><input required value={form.nombre} onChange={set("nombre")} autoComplete="name" /></label>
          <label className="campo"><span>Celular</span><input required inputMode="tel" value={form.celular} onChange={set("celular")} autoComplete="tel" /></label>
          <label className="campo"><span>Correo</span><input required type="email" value={form.correo} onChange={set("correo")} autoComplete="email" /></label>
          <label className="campo"><span>Motivo (opcional)</span><textarea rows="2" value={form.motivo} onChange={set("motivo")} /></label>
          {error && <p className="error">{error}</p>}
          <button className="btn" disabled={enviando}>{enviando ? "Agendando…" : "Confirmar cita"}</button>
        </form>
      )}
      {!horario && error && <p className="error">{error}</p>}
    </>
  );
}
