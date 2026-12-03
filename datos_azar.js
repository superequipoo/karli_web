const formulario = document.querySelector("#formulario");
const campoRespuesta = document.querySelector("#respuesta");
const pregunta = document.querySelector("#pregunta");
const listaDatos = document.querySelector("#lista-datos");
const instruccion = document.querySelector("#instruccion");
const tipoReto = document.querySelector("#tipo-reto");
const resultado = document.querySelector("#resultado");
const explicacion = document.querySelector("#explicacion");
const contador = document.querySelector("#contador");
const botonNuevo = document.querySelector("#nuevo-reto");

const CLAVE = "datos-azar-tercero-ejercicios-v1";
let ejercicioActual;
let numeroReto = 0;

function leerVistos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || [];
  } catch {
    return [];
  }
}

function crearEjercicio() {
  const datos = Array.from({ length: 5 }, () =>
    Math.floor(Math.random() * 21)
  ).sort((a, b) => a - b);

  const tipos = ["MEDIA", "MEDIANA", "RANGO"];
  const tipo = tipos[Math.floor(Math.random() * tipos.length)];
  let respuesta;
  let preguntaTexto;
  let indicacion;

  if (tipo === "MEDIA") {
    respuesta = datos.reduce((suma, valor) => suma + valor, 0) / datos.length;
    preguntaTexto = "¿Cuál es la media (promedio) de estos datos?";
    indicacion = "Suma los cinco valores y divide entre 5.";
  } else if (tipo === "MEDIANA") {
    respuesta = datos[2];
    preguntaTexto = "¿Cuál es la mediana de estos datos?";
    indicacion = "Los datos ya están ordenados. Encuentra el valor central.";
  } else {
    respuesta = datos[datos.length - 1] - datos[0];
    preguntaTexto = "¿Cuál es el rango de estos datos?";
    indicacion = "Resta el dato menor al dato mayor.";
  }

  return {
    id: `${tipo}-${datos.join("-")}`,
    tipo,
    datos,
    respuesta,
    preguntaTexto,
    indicacion
  };
}

function elegirEjercicio() {
  const vistos = new Set(leerVistos());
  let candidato;

  // Genera combinaciones distintas hasta encontrar un ejercicio nuevo.
  for (let intento = 0; intento < 5000; intento++) {
    candidato = crearEjercicio();
    if (!vistos.has(candidato.id)) break;
    candidato = null;
  }

  if (!candidato) {
    pregunta.textContent = "No se encontró otro ejercicio nuevo.";
    instruccion.textContent =
      "Borra los datos guardados de este sitio en el navegador para empezar otra vez.";
    formulario.hidden = true;
    botonNuevo.disabled = true;
    return;
  }

  ejercicioActual = candidato;
  vistos.add(candidato.id);
  localStorage.setItem(CLAVE, JSON.stringify([...vistos]));
  numeroReto++;

  formulario.hidden = false;
  botonNuevo.disabled = false;
  contador.textContent = `RETO ${String(numeroReto).padStart(2, "0")}`;
  tipoReto.textContent = candidato.tipo;
  pregunta.textContent = candidato.preguntaTexto;
  listaDatos.textContent = `Datos: ${candidato.datos.join(", ")}`;
  instruccion.textContent = candidato.indicacion;
  resultado.textContent = "";
  resultado.className = "resultado";
  explicacion.textContent = "";
  campoRespuesta.value = "";
}

formulario.addEventListener("submit", evento => {
  evento.preventDefault();

  const respuestaUsuario = Number(campoRespuesta.value);
  const respuestaCorrecta = ejercicioActual.respuesta;

  if (Math.abs(respuestaUsuario - respuestaCorrecta) < 0.0001) {
    resultado.textContent = "¡Correcto! Interpretaste bien los datos.";
    resultado.className = "resultado correcto";
  } else {
    resultado.textContent = "Revisa tus operaciones e inténtalo otra vez.";
    resultado.className = "resultado incorrecto";
  }

  explicacion.textContent =
    `La respuesta es ${respuestaCorrecta}. ${ejercicioActual.indicacion}`;
});

botonNuevo.addEventListener("click", elegirEjercicio);

elegirEjercicio();