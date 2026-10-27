import { useState } from "react";
import Intro from "./lessons/Intro.jsx";
import TicTacToe from "./lessons/TicTacToe.jsx";
import Todo from "./lessons/Todo.jsx";

const LESSONS = [
  { id: "intro", title: "1. Conceptos", Component: Intro },
  { id: "ttt", title: "2. Tres en raya", Component: TicTacToe },
  { id: "todo", title: "3. Lista de tareas", Component: Todo },
];

export default function App() {
  const [active, setActive] = useState("intro");
  const { Component } = LESSONS.find((l) => l.id === active);

  return (
    <div className="app">
      <header>
        <h1>Tutorial de React</h1>
        <p>
          Basado en el tutorial de{" "}
          <a href="https://es.legacy.reactjs.org/tutorial/tutorial.html">React (tres en raya)</a> y la guía de{" "}
          <a href="https://developer.mozilla.org/es/docs/Learn_web_development/Core/Frameworks_libraries/React_getting_started">MDN</a>.
        </p>
        <nav>
          {LESSONS.map((l) => (
            <button key={l.id} aria-pressed={l.id === active} onClick={() => setActive(l.id)}>
              {l.title}
            </button>
          ))}
        </nav>
      </header>
      <main>
        <Component />
      </main>
    </div>
  );
}
