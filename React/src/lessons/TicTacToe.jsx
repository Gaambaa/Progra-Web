import { useState } from "react";

function Square({ value, onSquareClick, highlight }) {
  return (
    <button className={"square" + (highlight ? " win" : "")} onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  const result = calculateWinner(squares);
  const winner = result?.player;

  function handleClick(i) {
    if (squares[i] || winner) return;
    const next = squares.slice(); // inmutabilidad: copia, no mutar
    next[i] = xIsNext ? "X" : "O";
    onPlay(next);
  }

  let status;
  if (winner) status = "Ganador: " + winner;
  else if (squares.every(Boolean)) status = "Empate";
  else status = "Siguiente jugador: " + (xIsNext ? "X" : "O");

  return (
    <>
      <div className="status">{status}</div>
      <div className="board">
        {squares.map((v, i) => (
          <Square key={i} value={v} highlight={result?.line.includes(i)} onSquareClick={() => handleClick(i)} />
        ))}
      </div>
    </>
  );
}

function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  return (
    <div className="game">
      <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      <ol className="moves">
        {history.map((_, move) => (
          <li key={move}>
            <button onClick={() => setCurrentMove(move)} aria-current={move === currentMove}>
              {move === 0 ? "Ir al inicio del juego" : "Ir al movimiento #" + move}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function calculateWinner(s) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  for (const line of lines) {
    const [a, b, c] = line;
    if (s[a] && s[a] === s[b] && s[a] === s[c]) return { player: s[a], line };
  }
  return null;
}

export default function TicTacToe() {
  return (
    <section>
      <h2>Tres en raya</h2>
      <p>Juega aquí; debajo está lo que enseña cada parte del código.</p>
      <Game />
      <h3>Qué aprendes</h3>
      <ol>
        <li><b>Componentes y props:</b> <code>Square</code> recibe <code>value</code> y <code>onSquareClick</code>.</li>
        <li><b>Estado:</b> cada <code>Square</code> no guarda nada; el estado vive en un ancestro común.</li>
        <li><b>Elevar el estado:</b> <code>Board</code> y <code>Game</code> gestionan las casillas y el historial.</li>
        <li><b>Inmutabilidad:</b> <code>squares.slice()</code> crea una copia; así se puede volver a movimientos pasados.</li>
        <li><b>Listas y key:</b> el historial se pinta con <code>map</code> y una <code>key</code> estable.</li>
        <li><b>Viaje en el tiempo:</b> <code>currentMove</code> decide qué entrada del historial se muestra; el turno se deriva de él, sin estado extra.</li>
      </ol>
      <h3>Retos</h3>
      <ul>
        <li>Muestra la posición (fila, columna) de cada movimiento.</li>
        <li>Pon en negrita el elemento seleccionado de la lista.</li>
        <li>Añade un botón para invertir el orden del historial.</li>
        <li>Dibuja el tablero con dos bucles en vez de código fijo.</li>
      </ul>
    </section>
  );
}
