const formulario = document.querySelector("#formulario");
const campoRespuesta = document.querySelector("#respuesta");
const pregunta = document.querySelector("#pregunta");
const instruccion = document.querySelector("#instruccion");
const tipoReto = document.querySelector("#tipo-reto");
const resultado = document.querySelector("#resultado");
const explicacion = document.querySelector("#explicacion");
const contador = document.querySelector("#contador");
const botonNuevo = document.querySelector("#nuevo-reto");

const CLAVE = "algebra-tercero-ejercicios-v1";
let ejercicioActual;
let numeroReto = 0;

function leerEjerciciosVistos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || [];
  } catch {
    return [];
  }
}

function guardarEjercicio(id) {
  const vistos = leerEjerciciosVistos();
  if (!vistos.includes(id)) vistos.push(id);
  localStorage.setItem(CLAVE, JSON.stringify(vistos));
}

function numeroAleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function crearCandidato() {
  const tipo = numeroAleatorio(1, 3);

  if (tipo === 1) {
    const a = numeroAleatorio(1, 5);
    const b = numeroAleatorio(-8, 8);
    const c = numeroAleatorio(-12, 12);
    const x = numeroAleatorio(-6, 10);

    return {
      id: `cuadratica-${a}-${b}-${c}-${x}`,
      tipo: "CUADRÁTICA",
      a, b, c, x,
      respuesta: a * x * x + b * x + c
    };
  }

  if (tipo === 2) {
    const a = numeroAleatorio(-9, 9) || 1;
    const b = numeroAleatorio(-15, 15);
    const x = numeroAleatorio(-8, 12);

    return {
      id: `lineal-${a}-${b}-${x}`,
      tipo: "RELACIÓN LINEAL",
      a, b, x,
      respuesta: a * x + b
    };
  }

  const m = numeroAleatorio(1, 8);
  const n = numeroAleatorio(1, 8);
  const x = numeroAleatorio(1, 12);

  return {
    id: `producto-${m}-${n}-${x}`,
    tipo: "PRODUCTO DE EXPRESIONES",
    m, n, x,
    respuesta: (x + m) * (x + n)
  };
}

function formatoSuma(valor) {
  return valor < 0 ? `− ${Math.abs(valor)}` : `+ ${valor}`;
}

function mostrarEjercicio(ejercicio) {
  ejercicioActual = ejercicio;
  guardarEjercicio(ejercicio.id);
  numeroReto++;

  contador.textContent = `RETO ${String(numeroReto).padStart(2, "0")}`;
  tipoReto.textContent = ejercicio.tipo;
  resultado.textContent = "";
  resultado.className = "resultado";
  explicacion.textContent = "";
  campoRespuesta.value = "";

  if (ejercicio.tipo === "CUADRÁTICA") {
    pregunta.textContent =
      `Calcula ${ejercicio.a}x² ${formatoSuma(ejercicio.b)}x ${formatoSuma(ejercicio.c)} cuando x = ${ejercicio.x}.`;
    instruccion.textContent =
      "Eleva x al cuadrado, multiplica cada término y realiza las sumas o restas.";
    explicacion.dataset.pasos =
      `${ejercicio.a}(${ejercicio.x})² ${formatoSuma(ejercicio.b)}(${ejercicio.x}) ${formatoSuma(ejercicio.c)}`;
  } else if (ejercicio.tipo === "RELACIÓN LINEAL") {
    pregunta.textContent =
      `Si y = ${ejercicio.a}x ${formatoSuma(ejercicio.b)}, ¿cuánto vale y cuando x = ${ejercicio.x}?`;
    instruccion.textContent =
      "Sustituye x por el valor indicado y resuelve.";
    explicacion.dataset.pasos =
      `y = ${ejercicio.a}(${ejercicio.x}) ${formatoSuma(ejercicio.b)}`;
  } else {
    pregunta.textContent =
      `Calcula (x + ${ejercicio.m})(x + ${ejercicio.n}) cuando x = ${ejercicio.x}.`;
    instruccion.textContent =
      "Sustituye x en los dos paréntesis y multiplica los resultados.";
    explicacion.dataset.pasos =
      `(${ejercicio.x} + ${ejercicio.m})(${ejercicio.x} + ${ejercicio.n})`;
  }

  campoRespuesta.focus();
}

function elegirEjercicio() {
  const vistos = new Set(leerEjerciciosVistos());
  let candidato;

  // Se prueban combinaciones distintas hasta encontrar una no utilizada.
  for (let intento = 0; intento < 500; intento++) {
    candidato = crearCandidato();
    if (!vistos.has(candidato.id)) {
      mostrarEjercicio(candidato);
      return;
    }
  }

  // Si hubo muchas colisiones aleatorias, se sigue buscando hasta encontrar uno libre.
  for (let intento = 0; intento < 10000; intento++) {
    candidato = crearCandidato();
    if (!vistos.has(candidato.id)) {
      mostrarEjercicio(candidato);
      return;
    }
  }

  pregunta.textContent = "Se terminaron las combinaciones disponibles.";
  instruccion.textContent =
    "Puedes borrar los datos de este sitio en el navegador para volver a empezar.";
  formulario.hidden = true;
  botonNuevo.disabled = true;
}

formulario.addEventListener("submit", evento => {
  evento.preventDefault();

  const respuestaUsuario = Number(campoRespuesta.value);

  if (respuestaUsuario === ejercicioActual.respuesta) {
    resultado.textContent = "¡Correcto! Resolviste la expresión.";
    resultado.className = "resultado correcto";
  } else {
    resultado.textContent = "Aún no. Revisa la sustitución y vuelve a intentarlo.";
    resultado.className = "resultado incorrecto";
  }

  explicacion.textContent =
    `Sustitución: ${explicacion.dataset.pasos} = ${ejercicioActual.respuesta}.`;
});

botonNuevo.addEventListener("click", elegirEjercicio);

elegirEjercicio();