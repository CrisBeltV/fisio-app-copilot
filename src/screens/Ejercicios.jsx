import { useEffect, useState } from "react";
import { supabase } from "../supabase";

export default function Ejercicios() {
  const [zonas, setZonas] = useState([]);
  const [zona, setZona] = useState(null);
  const [afecciones, setAfecciones] = useState([]);
  const [ejercicios, setEjercicios] = useState([]);
  const [abierto, setAbierto] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.from("zonas_cuerpo").select("*").order("id").then(({ data, error }) => {
      if (error) setError(error.message);
      else { setZonas(data); if (data[0]) setZona(data[0].id); }
    });
  }, []);

  useEffect(() => {
    if (!zona) return;
    setAbierto(null);
    supabase.from("afecciones").select("*, ejercicios(*)").eq("zona_id", zona).order("id").then(({ data, error }) => {
      if (error) return setError(error.message);
      setAfecciones(data);
      setEjercicios(data.flatMap((a) => a.ejercicios.map((e) => ({ ...e, afeccion: a.nombre }))));
    });
  }, [zona]);

  return (
    <>
      <h2>¿Dónde te molesta?</h2>
      {error && <p className="error">{error}</p>}
      <div className="chips">
        {zonas.map((z) => (
          <button key={z.id} className={"chip" + (zona === z.id ? " activa" : "")} onClick={() => setZona(z.id)}>
            {z.emoji} {z.nombre}
          </button>
        ))}
      </div>
      {afecciones.map((a) => (
        <p key={a.id} className="suave"><b>{a.nombre}.</b> {a.descripcion}</p>
      ))}
      {ejercicios.map((e) => (
        <div key={e.id} className="tarjeta clic" onClick={() => setAbierto(abierto === e.id ? null : e.id)}>
          <div className="fila">
            {e.imagen_url ? <img className="img" src={e.imagen_url} alt={e.nombre} /> : <div className="img">🧘</div>}
            <div>
              <h3>{e.nombre}</h3>
              <span className="etiqueta">{e.dificultad}</span>
              <span className="suave">{e.series} · {e.duracion_min} min</span>
            </div>
          </div>
          {abierto === e.id && (
            <div onClick={(ev) => ev.stopPropagation()}>
              {e.imagen_url && <img className="img img-grande" src={e.imagen_url} alt={e.nombre} />}
              <p>{e.descripcion}</p>
              <ol className="pasos">{(e.pasos || "").split("\n").map((p, i) => <li key={i}>{p}</li>)}</ol>
              {e.precauciones && <div className="aviso">⚠️ {e.precauciones}</div>}
              <Calificar ejercicioId={e.id} />
            </div>
          )}
        </div>
      ))}
      <p className="suave" style={{ fontSize: 12 }}>Contenido de ejemplo inventado. No reemplaza la evaluación de un profesional.</p>
    </>
  );
}

function Calificar({ ejercicioId }) {
  const [msg, setMsg] = useState("");
  async function votar(puntaje) {
    const { error } = await supabase.from("feedback").insert({ ejercicio_id: ejercicioId, puntaje });
    setMsg(error ? error.message : "¡Gracias por tu calificación!");
  }
  return (
    <div style={{ marginTop: 10 }}>
      <span className="suave">¿Te sirvió? </span>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} className="btn claro chico" style={{ margin: "0 2px" }} onClick={() => votar(n)}>{n}★</button>
      ))}
      {msg && <p className={msg.startsWith("¡") ? "exito" : "error"}>{msg}</p>}
    </div>
  );
}
