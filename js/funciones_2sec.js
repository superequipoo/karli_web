const formulario = document.querySelector("#formulario");
const campoRespuesta = document.querySelector("#respuesta");
const pregunta = document.querySelector("#pregunta");
const tablaReto = document.querySelector("#tabla-reto");
const instruccion = document.querySelector("#instruccion");
const tipoReto = document.querySelector("#tipo-reto");
const resultado = document.querySelector("#resultado");
const explicacion = document.querySelector("#explicacion");
const contador = document.querySelector("#contador");
const botonNuevo = document.querySelector("#nuevo-reto");

const CLAVE = "funciones-graficas-tercero-v1";
let ejercicioActual;
let numeroReto = 0;

function leerVistos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || [];
  } catch {
    return [];
  }
}

function numeroAleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function crearBanco() {
  const banco = [];

  // Funciones lineales: f(x) = mx + b
  for (let m = -8; m <= 8; m++) {
    if (m === 0) continue;
    for (let b = -12; b <= 12; b++) {
      for (let x = -8; x <= 12; x++) {
        banco.push({
          id: `lineal-${m}-${b}-${x}`,
          tipo: "FUNCIÓN LINEAL",
          expresion: `f(x) = ${m}x ${b < 0 ? "− " + Math.abs(b) : "+ " + b}`,
          x,
          respuesta: m * (x + 3) + b,
          calcular: valor => m * valor + b
        });
      }
    }
  }

  // Funciones cuadráticas sencillas: f(x) = ax² + c
  for (let a = 1; a <= 4; a++) {
    for (let c = -10; c <= 10; c++) {
      for (let x = -6; x <= 10; x++) {
        banco.push({
          id: `cuadratica-${a}-${c}-${x}`,
          tipo: "FUNCIÓN CUADRÁTICA",
          expresion: `f(x) = ${a}x² ${c < 0 ? "− " + Math.abs(c) : "+ " + c}`,
          x,
          respuesta: a * (x + 3) ** 2 + c,
          calcular: valor => a * valor ** 2 + c
        });
      }
    }
  }

  return banco;
}

function mezclar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

function elegirEjercicio() {
  const vistos = new Set(leerVistos());
  const disponibles = mezclar(
    crearBanco().filter(ejercicio => !vistos.has(ejercicio.id))
  );

  if (disponibles.length === 0) {
    pregunta.textContent = "Ya completaste todos los ejercicios disponibles.";
    tablaReto.innerHTML = "";
    instruccion.textContent =
      "Puedes borrar los datos de este sitio en el navegador para comenzar de nuevo.";
    formulario.hidden = true;
    botonNuevo.disabled = true;
    return;
  }

  ejercicioActual = disponibles[0];
  vistos.add(ejercicioActual.id);
  localStorage.setItem(CLAVE, JSON.stringify([...vistos]));
  numeroReto++;

  formulario.hidden = false;
  botonNuevo.disabled = false;
  contador.textContent = `RETO ${String(numeroReto).padStart(2, "0")}`;
  tipoReto.textContent = ejercicioActual.tipo;
  pregunta.textContent =
    `Observa ${ejercicioActual.expresion}. ¿Cuánto vale f(x) cuando x = ${ejercicioActual.x + 3}?`;

  const valoresX = [
    ejercicioActual.x,
    ejercicioActual.x + 1,
    ejercicioActual.x + 2
  ];
  const valoresY = valoresX.map(ejercicioActual.calcular);

  tablaReto.innerHTML = `
    <table class="tabla-datos">
      <thead>
        <tr><th>x</th>${valoresX.map(valor => `<td>${valor}</td>`).join("")}<th>${ejercicioActual.x + 3}</th></tr>
      </thead>
      <tbody>
        <tr><th>f(x)</th>${valoresY.map(valor => `<td>${valor}</td>`).join("")}<td>?</td></tr>
      </tbody>
    </table>
  `;

  instruccion.textContent =
    "Usa la expresión para calcular el valor que corresponde a la última entrada.";
  resultado.textContent = "";
  resultado.className = "resultado";
  explicacion.textContent = "";
  campoRespuesta.value = "";
  campoRespuesta.focus();
}

formulario.addEventListener("submit", evento => {
  evento.preventDefault();

  if (Number(campoRespuesta.value) === ejercicioActual.respuesta) {
    resultado.textContent = "¡Correcto! Encontraste el valor de la función.";
    resultado.className = "resultado correcto";
  } else {
    resultado.textContent = "Revisa la expresión y vuelve a intentarlo.";
    resultado.className = "resultado incorrecto";
  }

  explicacion.textContent =
    `Sustituye x = ${ejercicioActual.x + 3} en ${ejercicioActual.expresion}. El resultado es ${ejercicioActual.respuesta}.`;
});

botonNuevo.addEventListener("click", elegirEjercicio);

elegirEjercicio();