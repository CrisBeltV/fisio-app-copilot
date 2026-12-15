import { useEffect, useState } from "react";
import { supabase } from "../supabase";

const cuando = (iso) =>
  new Date(iso).toLocaleString("es-CO", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "America/Bogota" });

export default function MisCitas() {
  const [citas, setCitas] = useState(null);
  const [error, setError] = useState("");

  async function cargar() {
    const { data, error } = await supabase
      .from("citas").select("id,nombre,motivo,horarios(inicio),terapeutas(nombre,especialidad)").order("creado", { ascending: false });
    if (error) setError(error.message); else setCitas(data);
  }
  useEffect(() => { cargar(); }, []);

  async function cancelar(id) {
    const { error } = await supabase.rpc("cancelar_cita", { p_cita: id });
    if (error) setError(error.message); else cargar();
  }

  if (!citas) return <p className="suave">Cargando…</p>;
  return (
    <>
      <h2>Mis citas</h2>
      {error && <p className="error">{error}</p>}
      {citas.length === 0 && <p className="suave">Aún no tienes citas. Ve a “Agendar”.</p>}
      {citas.map((c) => (
        <div key={c.id} className="tarjeta">
          <h3>{c.terapeutas?.nombre}</h3>
          <span className="etiqueta">{c.terapeutas?.especialidad}</span>
          <p style={{ textTransform: "capitalize", margin: "8px 0 2px" }}>{c.horarios && cuando(c.horarios.inicio)}</p>
          <p className="suave" style={{ margin: 0 }}>A nombre de {c.nombre}{c.motivo ? ` · ${c.motivo}` : ""}</p>
          <button className="btn peligro chico" style={{ marginTop: 10 }} onClick={() => cancelar(c.id)}>Cancelar cita</button>
        </div>
      ))}
    </>
  );
}
