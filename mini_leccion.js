const STORAGE_KEY = "matematicas1-patrones-reto-secuencia";

const pregunta = document.getElementById("pregunta");
const tipoReto = document.getElementById("tipo-reto");
const instruccion = document.getElementById("instruccion");
const formulario = document.getElementById("formulario-reto");
const entrada = document.getElementById("respuesta");
const resultado = document.getElementById("resultado");
const explicacion = document.getElementById("explicacion-reto");
const numeroReto = document.getElementById("reto-numero");
const contador = document.getElementById("contador");

let retoActual;
let siguienteNumero = leerContador();

function leerContador() {
  try {
    const guardado = Number(localStorage.getItem(STORAGE_KEY));
    return Number.isSafeInteger(guardado) && guardado > 0 ? guardado : 1;
  } catch {
    return 1;
  }
}

function crearReto(numero) {
  const tipo = (numero - 1) % 3;
  const ciclo = Math.floor((numero - 1) / 3) + 1;

  if (tipo === 0) {
    const primero = ciclo + 3;
    const diferencia = ciclo + 2;
    const segundo = primero + diferencia;
    const tercero = segundo + diferencia;
    const cuarto = tercero + diferencia;
    const respuesta = cuarto + diferencia;

    return {
      tipo: "Secuencia aritmética",
      pregunta: `¿Qué número sigue en esta secuencia: ${primero}, ${segundo}, ${tercero}, ${cuarto}, …?`,
      instruccion: "Encuentra cuánto aumenta cada término y suma esa cantidad al último número.",
      respuesta,
      pasos: [
        `Calcula la diferencia entre los términos: ${segundo} − ${primero} = ${diferencia}.`,
        `Comprueba que se repita: ${tercero} − ${segundo} = ${diferencia} y ${cuarto} − ${tercero} = ${diferencia}.`,
        `Suma la diferencia al último término: ${cuarto} + ${diferencia} = ${respuesta}.`
      ]
    };
  }

  if (tipo === 1) {
    const primero = ciclo + 1;
    const segundo = primero * 2;
    const tercero = segundo * 2;
    const cuarto = tercero * 2;
    const respuesta = cuarto * 2;

    return {
      tipo: "Secuencia geométrica",
      pregunta: `¿Qué número sigue en esta secuencia: ${primero}, ${segundo}, ${tercero}, ${cuarto}, …?`,
      instruccion: "Compara los términos para hallar por cuánto se multiplica cada uno.",
      respuesta,
      pasos: [
        `Divide términos consecutivos: ${segundo} ÷ ${primero} = 2.`,
        "La razón común es 2: cada término se multiplica por 2.",
        `Multiplica el último término por 2: ${cuarto} × 2 = ${respuesta}.`
      ]
    };
  }

  const coeficiente = ciclo + 2;
  const constante = ciclo + 1;
  const posicion = ciclo + 4;
  const respuesta = coeficiente * posicion + constante;

  return {
    tipo: "Regla general",
    pregunta: `Una secuencia sigue la regla aₙ = ${coeficiente}n + ${constante}. ¿Cuál es el término que ocupa la posición n = ${posicion}?`,
    instruccion: "Sustituye n por el número de posición y resuelve las operaciones.",
    respuesta,
    pasos: [
      `Sustituye n = ${posicion}: aₙ = ${coeficiente}(${posicion}) + ${constante}.`,
      `Multiplica: ${coeficiente * posicion} + ${constante}.`,
      `Suma: el término de la posición ${posicion} es ${respuesta}.`
    ]
  };
}

function mostrarExplicacion() {
  explicacion.replaceChildren();

  const titulo = document.createElement("p");
  const negrita = document.createElement("strong");
  negrita.textContent = "Solución paso a paso:";
  titulo.appendChild(negrita);
  explicacion.appendChild(titulo);

  retoActual.pasos.forEach((paso, indice) => {
    const linea = document.createElement("p");
    linea.textContent = `${indice + 1}. ${paso}`;
    explicacion.appendChild(linea);
  });

  explicacion.hidden = false;
}

function generarReto() {
  const numero = siguienteNumero;
  retoActual = crearReto(numero);

  numeroReto.textContent = `Reto ${numero}`;
  tipoReto.textContent = retoActual.tipo;
  pregunta.textContent = retoActual.pregunta;
  instruccion.textContent = retoActual.instruccion;

  entrada.value = "";
  resultado.textContent = "";
  resultado.className = "resultado";
  explicacion.hidden = true;
  contador.textContent = String(numero);

  siguienteNumero += 1;

  try {
    localStorage.setItem(STORAGE_KEY, String(siguienteNumero));
  } catch {
    // Los ejercicios funcionan aunque el navegador no pueda guardar el contador.
  }
}

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const texto = entrada.value.trim().replace(",", ".");
  const valor = Number(texto);

  resultado.className = "resultado";

  if (texto === "" || !Number.isFinite(valor)) {
    resultado.textContent = "Escribe un número para revisar tu respuesta.";
    resultado.classList.add("incorrecto");
    entrada.focus();
    return;
  }

  if (Math.abs(valor - retoActual.respuesta) < 0.000001) {
    resultado.textContent = "¡Correcto! Puedes revisar la explicación paso a paso.";
    resultado.classList.add("correcto");
  } else {
    resultado.textContent = "Aún no. Busca la regla y vuelve a intentarlo.";
    resultado.classList.add("incorrecto");
  }
});

document.getElementById("ver-pasos").addEventListener("click", mostrarExplicacion);
document.getElementById("nuevo-reto").addEventListener("click", generarReto);

generarReto();