
const titulo = document.getElementById("titulo");
const contenido = document.getElementById("contenido");

const fuente = document.getElementById("fuente");
const tamano = document.getElementById("tamano");
const color = document.getElementById("color");

const listaSlides = document.getElementById("lista-slides");

const btnAgregar = document.getElementById("agregar");
const btnEliminar = document.getElementById("eliminar");
const btnGuardar = document.getElementById("guardar");
const btnPresentar = document.getElementById("presentar");

function nuevaSlide() {
  return {
    titulo: "Nueva diapositiva",
    contenido: "Escribe aquí...",
    fuente: "Arial",
    tamano: "16",
    color: "#000000"
  };
}

let slides = [
  {
    titulo: "Mi documento",
    contenido: "Escribe aquí el contenido de tu diapositiva...",
    fuente: "Arial",
    tamano: "16",
    color: "#000000"
  }
];

let actual = 0;
let presentando = false;

function actualizarSlide() {
  slides[actual] = {
    titulo: titulo.value,
    contenido: contenido.innerText,
    fuente: fuente.value,
    tamano: tamano.value,
    color: color.value
  };

  actualizarLista();
}

function aplicarEstilos() {
  contenido.style.fontFamily = fuente.value;
  contenido.style.fontSize = tamano.value + "px";
  contenido.style.color = color.value;
}

function mostrarSlide() {
  const datos = slides[actual];

  titulo.value = datos.titulo;
  contenido.innerText = datos.contenido;

  fuente.value = datos.fuente;
  tamano.value = datos.tamano;
  color.value = datos.color;

  aplicarEstilos();
  actualizarLista();
}

function actualizarLista() {
  listaSlides.innerHTML = "";

  slides.forEach((datos, indice) => {
    const boton = document.createElement("button");

    boton.type = "button";
    boton.className = "slide-item w3-button w3-round";

    if (indice === actual) {
      boton.classList.add("activo");
    }

    boton.textContent =
      (indice + 1) + ". " +
      (datos.titulo || "Sin título");

    boton.addEventListener("click", () => {
      actualizarSlide();
      actual = indice;
      mostrarSlide();
    });

    listaSlides.appendChild(boton);
  });
}

btnAgregar.addEventListener("click", () => {
  actualizarSlide();

  slides.push(nuevaSlide());

  actual = slides.length - 1;

  mostrarSlide();
});

btnEliminar.addEventListener("click", () => {
  if (slides.length === 1) {
    alert("Debe existir al menos una diapositiva.");
    return;
  }

  slides.splice(actual, 1);

  actual = Math.min(actual, slides.length - 1);

  mostrarSlide();
});

btnGuardar.addEventListener("click", () => {
  actualizarSlide();

  try {
    const datos = JSON.stringify(slides);

    localStorage.setItem("misSlides", datos);

    alert("Diapositivas guardadas correctamente.");
  } catch (error) {
    alert("No se pudieron guardar las diapositivas.");
    console.error(error);
  }
});

function cargarSlides() {
  try {
    const guardados = localStorage.getItem("misSlides");

    if (guardados) {
      const datos = JSON.parse(guardados);

      if (Array.isArray(datos) && datos.length > 0) {
        slides = datos;
      }
    }
  } catch (error) {
    console.error("Error al cargar:", error);
  }

  mostrarSlide();
}

titulo.addEventListener("input", actualizarSlide);
contenido.addEventListener("input", actualizarSlide);

fuente.addEventListener("change", () => {
  aplicarEstilos();
  actualizarSlide();
});

tamano.addEventListener("change", () => {
  aplicarEstilos();
  actualizarSlide();
});

color.addEventListener("input", () => {
  aplicarEstilos();
  actualizarSlide();
});

function terminarPresentacion() {
  presentando = false;

  document.body.classList.remove("presentacion");

  titulo.readOnly = false;
  contenido.contentEditable = "true";
}

btnPresentar.addEventListener("click", () => {
  actualizarSlide();

  presentando = true;

  document.body.classList.add("presentacion");

  titulo.readOnly = true;
  contenido.contentEditable = "false";

  titulo.blur();
  contenido.blur();
});

document.addEventListener("keydown", (evento) => {
  if (!presentando) {
    return;
  }

  if (evento.key === "Escape") {
    terminarPresentacion();
  } else if (evento.key === "ArrowRight") {
    evento.preventDefault();

    if (actual < slides.length - 1) {
      actual++;
      mostrarSlide();
    }
  } else if (evento.key === "ArrowLeft") {
    evento.preventDefault();

    if (actual > 0) {
      actual--;
      mostrarSlide();
    }
  }
});

cargarSlides();
