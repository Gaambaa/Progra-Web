import { useState } from "react";

function Saludo({ nombre }) {
  return <p className="demo">¡Hola, {nombre}!</p>;
}

function Contador() {
  const [n, setN] = useState(0);
  return (
    <button onClick={() => setN(n + 1)}>Clics: {n}</button>
  );
}

export default function Intro() {
  const [nombre, setNombre] = useState("mundo");
  return (
    <section>
      <h2>Conceptos básicos</h2>

      <h3>Componentes</h3>
      <p>
        Un componente es una función que devuelve JSX (marcado parecido a HTML). Su nombre empieza con mayúscula.
      </p>
      <pre>{`function Saludo({ nombre }) {
  return <p>¡Hola, {nombre}!</p>;
}`}</pre>
      <Saludo nombre={nombre} />

      <h3>Props</h3>
      <p>Las props son los argumentos de un componente: fluyen del padre al hijo y son de solo lectura.</p>
      <input value={nombre} onChange={(e) => setNombre(e.target.value)} aria-label="Nombre" />

      <h3>Estado con useState</h3>
      <p>
        <code>useState</code> devuelve el valor actual y una función para cambiarlo. Al llamarla, React vuelve a
        renderizar el componente.
      </p>
      <pre>{`const [n, setN] = useState(0);
<button onClick={() => setN(n + 1)}>Clics: {n}</button>`}</pre>
      <Contador />

      <h3>Qué sigue</h3>
      <ul>
        <li>Tres en raya: estado elevado, props, historial y “viaje en el tiempo”.</li>
        <li>Lista de tareas: formularios, listas con <code>key</code>, filtros, edición y <code>useRef</code>/<code>useEffect</code>.</li>
      </ul>
    </section>
  );
}
