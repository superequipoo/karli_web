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
const grafica = document.querySelector("#grafica");

const CLAVE = "relacion-cuadratica-ejercicios-v1";
let ejercicioActual;
let numeroReto = 0;

function leerVistos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || [];
  } catch {
    return [];
  }
}

function crearBanco() {
  const banco = [];

  // Funciones de la forma y = a(x - h)² + k.
  for (let a = 1; a <= 3; a++) {
    for (let h = -3; h <= 3; h++) {
      for (let k = -4; k <= 4; k++) {
        for (let x = h - 4; x <= h + 4; x++) {
          banco.push({
            id: `${a}-${h}-${k}-${x}`,
            a, h, k, x,
            valor: valorFuncion(a, h, k, x)
          });
        }
      }
    }
  }

  return banco;
}

function valorFuncion(a, h, k, x) {
  return a * (x - h) ** 2 + k;
}

function mezclar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

function crearGrafica(ejercicio) {
  const { a, h, k, x } = ejercicio;
  const ancho = 300;
  const alto = 190;
  const margen = 25;
  const minimoX = h - 4;
  const maximoX = h + 4;
  const valoresY = [];

  for (let valorX = minimoX; valorX <= maximoX; valorX += 0.25) {
    valoresY.push(valorFuncion(a, h, k, valorX));
  }

  const minimoY = Math.min(...valoresY, 0) - 2;
  const maximoY = Math.max(...valoresY, 0) + 2;

  const px = valor =>
    margen + ((valor - minimoX) / (maximoX - minimoX)) * (ancho - margen * 2);

  const py = valor =>
    alto - margen - ((valor - minimoY) / (maximoY - minimoY)) * (alto - margen * 2);

  let contenido = "";

  for (let i = 0; i <= 8; i++) {
    const gx = margen + (i / 8) * (ancho - margen * 2);
    contenido += `<line x1="${gx}" y1="${margen}" x2="${gx}" y2="${alto - margen}" class="rejilla"/>`;
  }

  for (let i = 0; i <= 4; i++) {
    const gy = margen + (i / 4) * (alto - margen * 2);
    contenido += `<line x1="${margen}" y1="${gy}" x2="${ancho - margen}" y2="${gy}" class="rejilla"/>`;
  }

  if (minimoY <= 0 && maximoY >= 0) {
    contenido += `<line x1="${margen}" y1="${py(0)}" x2="${ancho - margen}" y2="${py(0)}" class="eje"/>`;
  }

  if (minimoX <= 0 && maximoX >= 0) {
    contenido += `<line x1="${px(0)}" y1="${margen}" x2="${px(0)}" y2="${alto - margen}" class="eje"/>`;
  }

  let ruta = "";
  for (let valorX = minimoX; valorX <= maximoX; valorX += 0.25) {
    const punto = `${px(valorX)},${py(valorFuncion(a, h, k, valorX))}`;
    ruta += `${ruta ? " L" : "M"} ${punto}`;
  }

  contenido += `<path d="${ruta}" class="parabola"/>`;

  // Marca los valores de la tabla; el último punto queda resaltado.
  for (let valorX = h - 2; valorX <= h + 2; valorX++) {
    const esRespuesta = valorX === x;
    contenido += `
      <circle
        cx="${px(valorX)}"
        cy="${py(valorFuncion(a, h, k, valorX))}"
        r="${esRespuesta ? 5 : 3.5}"
        class="${esRespuesta ? "punto punto-pendiente" : "punto"}"
      />
    `;
  }

  grafica.innerHTML = contenido;
}

function mostrarEjercicio(ejercicio) {
  ejercicioActual = ejercicio;

  const vistos = leerVistos();
  vistos.push(ejercicio.id);
  localStorage.setItem(CLAVE, JSON.stringify(vistos));

  numeroReto++;
  contador.textContent = `RETO ${String(numeroReto).padStart(2, "0")}`;
  tipoReto.textContent = "RELACIÓN CUADRÁTICA";

  pregunta.textContent =
    `Para y = ${ejercicio.a}(x ${ejercicio.h < 0 ? "+ " + Math.abs(ejercicio.h) : "− " + ejercicio.h})² ${ejercicio.k < 0 ? "− " + Math.abs(ejercicio.k) : "+ " + ejercicio.k}, calcula y cuando x = ${ejercicio.x}.`;

  let encabezado = "<tr><th>x</th>";
  let fila = "<tr><th>y</th>";

  for (let valorX = ejercicio.h - 2; valorX <= ejercicio.h + 2; valorX++) {
    encabezado += `<td>${valorX}</td>`;
    fila += `<td>${valorX === ejercicio.x ? "?" : valorFuncion(ejercicio.a, ejercicio.h, ejercicio.k, valorX)}</td>`;
  }

  encabezado += "</tr>";
  fila += "</tr>";
  tablaReto.innerHTML = `<table class="tabla-datos"><thead>${encabezado}</thead><tbody>${fila}</tbody></table>`;

  instruccion.textContent =
    "La tabla y la gráfica representan la misma relación. Sustituye x en la expresión para encontrar y.";

  crearGrafica(ejercicio);
  resultado.textContent = "";
  resultado.className = "resultado";
  explicacion.textContent = "";
  campoRespuesta.value = "";
}

function elegirEjercicio() {
  const vistos = new Set(leerVistos());
  const disponibles = mezclar(
    crearBanco().filter(ejercicio => !vistos.has(ejercicio.id))
  );

  if (disponibles.length === 0) {
    pregunta.textContent = "Ya completaste todos los ejercicios disponibles.";
    tablaReto.innerHTML = "";
    grafica.innerHTML = "";
    instruccion.textContent =
      "Puedes borrar los datos de este sitio en el navegador para comenzar de nuevo.";
    formulario.hidden = true;
    botonNuevo.disabled = true;
    return;
  }

  formulario.hidden = false;
  botonNuevo.disabled = false;
  mostrarEjercicio(disponibles[0]);
}

formulario.addEventListener("submit", evento => {
  evento.preventDefault();

  if (Number(campoRespuesta.value) === ejercicioActual.valor) {
    resultado.textContent = "¡Correcto! Calculaste el valor de la función.";
    resultado.className = "resultado correcto";
  } else {
    resultado.textContent = "Revisa la sustitución y vuelve a intentarlo.";
    resultado.className = "resultado incorrecto";
  }

  const { a, h, k, x } = ejercicioActual;
  explicacion.textContent =
    `Sustituye x = ${x}: y = ${a}(${x} − (${h}))² + (${k}) = ${ejercicioActual.valor}.`;
});

botonNuevo.addEventListener("click", elegirEjercicio);

elegirEjercicio();                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        