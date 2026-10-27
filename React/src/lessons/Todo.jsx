import { useEffect, useRef, useState } from "react";

const FILTERS = {
  Todas: () => true,
  Activas: (t) => !t.completed,
  Completadas: (t) => t.completed,
};
const FILTER_NAMES = Object.keys(FILTERS);

function usePrevious(value) {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  });
  return ref.current;
}

function Form({ addTask }) {
  const [name, setName] = useState("");
  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    addTask(name.trim());
    setName("");
  }
  return (
    <form onSubmit={handleSubmit} className="todo-form">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="¿Qué hay que hacer?" aria-label="Nueva tarea" />
      <button type="submit">Añadir</button>
    </form>
  );
}

function Task({ task, toggle, remove, edit }) {
  const [isEditing, setEditing] = useState(false);
  const [newName, setNewName] = useState(task.name);
  const editFieldRef = useRef(null);
  const editButtonRef = useRef(null);
  const wasEditing = usePrevious(isEditing);

  // gestión del foco al entrar/salir del modo edición
  useEffect(() => {
    if (!wasEditing && isEditing) editFieldRef.current.focus();
    else if (wasEditing && !isEditing) editButtonRef.current.focus();
  }, [wasEditing, isEditing]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    edit(task.id, newName.trim());
    setEditing(false);
  }

  if (isEditing) {
    return (
      <li>
        <form onSubmit={handleSubmit} className="todo-form">
          <input ref={editFieldRef} value={newName} onChange={(e) => setNewName(e.target.value)} aria-label={"Nuevo nombre para " + task.name} />
          <button type="button" onClick={() => { setNewName(task.name); setEditing(false); }}>Cancelar</button>
          <button type="submit">Guardar</button>
        </form>
      </li>
    );
  }
  return (
    <li className="task">
      <label>
        <input type="checkbox" checked={task.completed} onChange={() => toggle(task.id)} />
        <span className={task.completed ? "done" : ""}>{task.name}</span>
      </label>
      <span>
        <button ref={editButtonRef} onClick={() => setEditing(true)}>Editar</button>{" "}
        <button onClick={() => remove(task.id)}>Eliminar</button>
      </span>
    </li>
  );
}

let nextId = 4;

export default function Todo() {
  const [tasks, setTasks] = useState([
    { id: 1, name: "Aprender componentes", completed: true },
    { id: 2, name: "Entender el estado", completed: false },
    { id: 3, name: "Construir algo propio", completed: false },
  ]);
  const [filter, setFilter] = useState("Todas");
  const listHeadingRef = useRef(null);
  const prevLength = usePrevious(tasks.length);

  useEffect(() => {
    if (prevLength !== undefined && tasks.length < prevLength) listHeadingRef.current.focus();
  }, [tasks.length, prevLength]);

  const addTask = (name) => setTasks([...tasks, { id: nextId++, name, completed: false }]);
  const toggle = (id) => setTasks(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  const remove = (id) => setTasks(tasks.filter((t) => t.id !== id));
  const edit = (id, name) => setTasks(tasks.map((t) => (t.id === id ? { ...t, name } : t)));

  const visible = tasks.filter(FILTERS[filter]);
  const noun = visible.length === 1 ? "tarea" : "tareas";

  return (
    <section>
      <h2>Lista de tareas</h2>
      <Form addTask={addTask} />
      <div className="filters">
        {FILTER_NAMES.map((n) => (
          <button key={n} aria-pressed={n === filter} onClick={() => setFilter(n)}>{n}</button>
        ))}
      </div>
      <h3 tabIndex={-1} ref={listHeadingRef}>{visible.length} {noun} restantes</h3>
      <ul className="todo-list">
        {visible.map((t) => (
          <Task key={t.id} task={t} toggle={toggle} remove={remove} edit={edit} />
        ))}
      </ul>

      <h3>Qué aprendes</h3>
      <ul>
        <li><b>Formularios controlados:</b> el <code>input</code> muestra el estado <code>name</code> y lo actualiza con <code>onChange</code>.</li>
        <li><b>Callbacks como props:</b> <code>Form</code> recibe <code>addTask</code> del padre para comunicarse hacia arriba.</li>
        <li><b>Listas y key:</b> cada <code>Task</code> usa un <code>id</code> único como <code>key</code>.</li>
        <li><b>Filtrar:</b> el filtro es estado; la lista visible se deriva con <code>filter</code>.</li>
        <li><b>Edición condicional:</b> <code>isEditing</code> cambia entre dos vistas del mismo componente.</li>
        <li><b>useRef y useEffect:</b> mueven el foco tras editar o eliminar (accesibilidad). <code>usePrevious</code> es un hook propio.</li>
      </ul>
      <h3>Retos</h3>
      <ul>
        <li>Guarda las tareas en <code>localStorage</code> con <code>useEffect</code>.</li>
        <li>Añade un botón “Borrar completadas”.</li>
        <li>Mueve el estado a un <code>useReducer</code>.</li>
      </ul>
    </section>
  );
}
