const formulario = document.querySelector("#formulario");
const campoRespuesta = document.querySelector("#respuesta");
const pregunta = document.querySelector("#pregunta");
const tablaReto = document.querySelector("#tabla-reto");
const resultado = document.querySelector("#resultado");
const explicacion = document.querySelector("#explicacion");
const contador = document.querySelector("#contador");
const botonNuevo = document.querySelector("#nuevo-reto");

const CLAVE = "patrones-relaciones-ejercicios-v1";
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

function crearEjercicios() {
  const ejercicios = [];

  // Cada combinación de a, b y x genera un ejercicio diferente:
  // y = ax + b, con el último valor de y oculto.
  for (let a = -9; a <= 9; a++) {
    if (a === 0) continue;

    for (let b = -12; b <= 12; b++) {
      for (let x = -5; x <= 15; x++) {
        const id = `${a},${b},${x}`;
        ejercicios.push({ id, a, b, x });
      }
    }
  }

  return ejercicios;
}

function mezclar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

function elegirEjercicio() {
  const vistos = leerEjerciciosVistos();
  const disponibles = mezclar(
    crearEjercicios().filter(ejercicio => !vistos.includes(ejercicio.id))
  );

  if (disponibles.length === 0) {
    pregunta.textContent = "Ya completaste todos los ejercicios disponibles.";
    tablaReto.textContent = "Puedes borrar los datos de este sitio en el navegador para comenzar de nuevo.";
    formulario.hidden = true;
    botonNuevo.disabled = true;
    return;
  }

  formulario.hidden = false;
  botonNuevo.disabled = false;
  ejercicioActual = disponibles[0];
  guardarEjercicio(ejercicioActual.id);
  numeroReto++;

  const { a, b, x } = ejercicioActual;
  const valoresX = [x, x + 1, x + 2, x + 3];
  const valoresY = valoresX.map(valor => a * valor + b);
  const regla = `y = ${a}x ${b < 0 ? "− " + Math.abs(b) : "+ " + b}`;

  pregunta.textContent = `Usa la regla ${regla}. ¿Cuánto vale y cuando x = ${x + 3}?`;
  tablaReto.textContent =
    `Tabla: x = ${valoresX.join(", ")}. ` +
    `Los primeros valores de y son ${valoresY.slice(0, 3).join(", ")}.`;

  contador.textContent = `RETO ${String(numeroReto).padStart(2, "0")}`;
  resultado.textContent = "";
  resultado.className = "resultado";
  explicacion.textContent = "";
  campoRespuesta.value = "";
  campoRespuesta.focus();
}

formulario.addEventListener("submit", evento => {
  evento.preventDefault();

  const respuestaUsuario = Number(campoRespuesta.value);
  const { a, b, x } = ejercicioActual;
  const xSolicitada = x + 3;
  const respuestaCorrecta = a * xSolicitada + b;

  if (respuestaUsuario === respuestaCorrecta) {
    resultado.textContent = "¡Correcto! Encontraste el valor.";
    resultado.className = "resultado correcto";
  } else {
    resultado.textContent = "Todavía no. Revisa la regla y vuelve a calcular.";
    resultado.className = "resultado incorrecto";
  }

  explicacion.textContent =
    `Sustituye x = ${xSolicitada}: y = ${a}(${xSolicitada}) ${b < 0 ? "− " + Math.abs(b) : "+ " + b} = ${respuestaCorrecta}.`;
});

botonNuevo.addEventListener("click", elegirEjercicio);

elegirEjercicio();