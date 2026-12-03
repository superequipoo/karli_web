/* ========================================
   CONFIGURACIÓN DEL JUEGO
======================================== */

const TAMANO = 10;

const PALABRAS = [
    "ESCUELA",
    "LECTURA",
    "CIENCIA",
    "HISTORIA",
    "CULTURA",
    "LENGUAJE"
];

const PUNTOS_PALABRA = 100;
const PUNTOS_COMPLETAR = 50;


/* ========================================
   ELEMENTOS HTML
======================================== */

const tablero = document.getElementById("tablero");
const listaPalabras = document.getElementById("lista-palabras");

const puntuacionHTML = document.getElementById("puntuacion");
const rachaHTML = document.getElementById("racha");
const mejorRachaHTML = document.getElementById("mejor-racha");
const recordHTML = document.getElementById("record");

const contadorPalabras = document.getElementById("contador-palabras");
const barraProgreso = document.getElementById("barra-progreso");
const porcentajeHTML = document.getElementById("porcentaje");

const mensaje = document.getElementById("mensaje");

const resultado = document.getElementById("resultado");
const puntosFinales = document.getElementById("puntos-finales");
const mensajeFinal = document.getElementById("mensaje-final");


/* ========================================
   VARIABLES DEL JUEGO
======================================== */

let matriz = [];
let palabrasEncontradas = [];

let puntuacion = 0;
let racha = 0;
let mejorRacha = 0;

let seleccionInicial = null;
let seleccionActual = [];

let partidaTerminada = false;
let arrastrando = false;

let celdasEncontradas = new Set();

let record = Number(localStorage.getItem("sopaRecord")) || 0;
let recordRacha = Number(localStorage.getItem("sopaMejorRacha")) || 0;


/* ========================================
   DIRECCIONES DE LAS PALABRAS
======================================== */

const DIRECCIONES = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0]
];


/* ========================================
   CREAR MATRIZ
======================================== */

function crearMatriz() {

    matriz = [];

    for (let fila = 0; fila < TAMANO; fila++) {

        let nuevaFila = [];

        for (let columna = 0; columna < TAMANO; columna++) {
            nuevaFila.push("");
        }

        matriz.push(nuevaFila);
    }

}


/* ========================================
   COLOCAR PALABRAS
======================================== */

function colocarPalabra(palabra) {

    let colocada = false;
    let intentos = 0;

    while (!colocada && intentos < 500) {

        intentos++;

        const direccion =
            DIRECCIONES[Math.floor(Math.random() * DIRECCIONES.length)];

        const [df, dc] = direccion;

        const fila = Math.floor(Math.random() * TAMANO);
        const columna = Math.floor(Math.random() * TAMANO);

        const finalFila = fila + df * (palabra.length - 1);
        const finalColumna = columna + dc * (palabra.length - 1);

        if (
            finalFila < 0 ||
            finalFila >= TAMANO ||
            finalColumna < 0 ||
            finalColumna >= TAMANO
        ) {
            continue;
        }

        let puedeColocar = true;

        for (let i = 0; i < palabra.length; i++) {

            const f = fila + df * i;
            const c = columna + dc * i;

            const letraActual = matriz[f][c];

            if (letraActual !== "" && letraActual !== palabra[i]) {
                puedeColocar = false;
                break;
            }

        }

        if (!puedeColocar) continue;

        for (let i = 0; i < palabra.length; i++) {

            const f = fila + df * i;
            const c = columna + dc * i;

            matriz[f][c] = palabra[i];

        }

        colocada = true;
    }

    return colocada;
}


/* ========================================
   COMPLETAR ESPACIOS VACÍOS
======================================== */

function rellenarMatriz() {

    const letras = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";

    for (let fila = 0; fila < TAMANO; fila++) {

        for (let columna = 0; columna < TAMANO; columna++) {

            if (matriz[fila][columna] === "") {

                const indice = Math.floor(Math.random() * letras.length);

                matriz[fila][columna] = letras[indice];

            }

        }

    }

}


/* ========================================
   GENERAR TABLERO
======================================== */

function generarTablero() {

    tablero.innerHTML = "";

    for (let fila = 0; fila < TAMANO; fila++) {

        for (let columna = 0; columna < TAMANO; columna++) {

            const boton = document.createElement("button");

            boton.className = "celda";
            boton.textContent = matriz[fila][columna];

            boton.dataset.fila = fila;
            boton.dataset.columna = columna;

            boton.type = "button";
            boton.setAttribute("aria-label", `Fila ${fila + 1}, columna ${columna + 1}, letra ${matriz[fila][columna]}`);

            boton.addEventListener("pointerdown", iniciarSeleccion);
            boton.addEventListener("pointerenter", moverSeleccion);
            boton.addEventListener("pointerup", terminarSeleccion);

            tablero.appendChild(boton);

        }

    }

}


/* ========================================
   LISTA DE PALABRAS
======================================== */

function generarLista() {

    listaPalabras.innerHTML = "";

    PALABRAS.forEach(palabra => {

        const elemento = document.createElement("div");

        elemento.className = "palabra";
        elemento.id = "palabra-" + palabra;

        elemento.innerHTML = `
            <span>${palabra}</span>
            <span class="estado">○</span>
        `;

        listaPalabras.appendChild(elemento);

    });

}


/* ========================================
   SELECCIÓN DE LETRAS
======================================== */

function obtenerCelda(elemento) {

    return elemento.closest(".celda");
}


function iniciarSeleccion(evento) {

    if (partidaTerminada) return;

    const celda = obtenerCelda(evento.target);

    if (!celda) return;

    evento.preventDefault();

    arrastrando = true;

    seleccionInicial = {
        fila: Number(celda.dataset.fila),
        columna: Number(celda.dataset.columna)
    };

    seleccionActual = [seleccionInicial];

    limpiarSeleccionVisual();

    celda.classList.add("seleccionada");

}


function moverSeleccion(evento) {

    if (!arrastrando || !seleccionInicial) return;

    const celda = obtenerCelda(evento.target);

    if (!celda) return;

    const fila = Number(celda.dataset.fila);
    const columna = Number(celda.dataset.columna);

    const nuevaSeleccion = obtenerCamino(
        seleccionInicial,
        { fila, columna }
    );

    if (!nuevaSeleccion) return;

    seleccionActual = nuevaSeleccion;

    pintarSeleccion();

}


function terminarSeleccion() {

    if (!arrastrando) return;

    arrastrando = false;

    comprobarPalabra();

    seleccionInicial = null;
    seleccionActual = [];

}


document.addEventListener("pointerup", terminarSeleccion);


/* ========================================
   OBTENER CAMINO RECTO
======================================== */

function obtenerCamino(inicio, fin) {

    const df = fin.fila - inicio.fila;
    const dc = fin.columna - inicio.columna;

    if (df === 0 && dc === 0) {
        return [inicio];
    }

    if (df !== 0 && dc !== 0) return null;

    const pasos = Math.max(Math.abs(df), Math.abs(dc));

    const pasoFila = Math.sign(df);
    const pasoColumna = Math.sign(dc);

    const camino = [];

    for (let i = 0; i <= pasos; i++) {

        camino.push({
            fila: inicio.fila + pasoFila * i,
            columna: inicio.columna + pasoColumna * i
        });

    }

    return camino;
}


/* ========================================
   PINTAR SELECCIÓN
======================================== */

function pintarSeleccion() {

    limpiarSeleccionVisual();

    seleccionActual.forEach(posicion => {

        const celda = buscarCelda(posicion);

        if (celda) {
            celda.classList.add("seleccionada");
        }

    });

}


function limpiarSeleccionVisual() {

    document.querySelectorAll(".celda.seleccionada").forEach(celda => {
        celda.classList.remove("seleccionada");
    });

}


function buscarCelda(posicion) {

    return document.querySelector(
        `.celda[data-fila="${posicion.fila}"][data-columna="${posicion.columna}"]`
    );

}


/* ========================================
   COMPROBAR PALABRA
======================================== */

function comprobarPalabra() {

    if (seleccionActual.length < 2) {
        limpiarSeleccionVisual();
        return;
    }

    const palabra = seleccionActual
        .map(posicion => matriz[posicion.fila][posicion.columna])
        .join("");

    const palabraInvertida = palabra.split("").reverse().join("");

    const encontrada = PALABRAS.find(p =>
        !palabrasEncontradas.includes(p) &&
        (p === palabra || p === palabraInvertida)
    );

    if (encontrada) {

        registrarPalabra(encontrada);

    } else {

        mensaje.textContent = "Esa palabra no está en la lista. ¡Inténtalo de nuevo!";

        limpiarSeleccionVisual();

        racha = 0;
        actualizarEstadisticas();

    }

}


/* ========================================
   REGISTRAR PALABRA
======================================== */

function registrarPalabra(palabra) {

    palabrasEncontradas.push(palabra);

    puntuacion += PUNTOS_PALABRA;
    racha++;

    if (racha > mejorRacha) {
        mejorRacha = racha;
    }

    if (puntuacion > record) {

        record = puntuacion;

        localStorage.setItem("sopaRecord", record);

    }

    if (mejorRacha > recordRacha) {

        recordRacha = mejorRacha;

        localStorage.setItem("sopaMejorRacha", recordRacha);

    }

    seleccionActual.forEach(posicion => {

        const clave = `${posicion.fila}-${posicion.columna}`;

        celdasEncontradas.add(clave);

    });

    pintarEncontradas();

    mensaje.textContent = `¡Excelente! Encontraste ${palabra}. +${PUNTOS_PALABRA} puntos. 🔥`;

    actualizarLista();
    actualizarEstadisticas();
    actualizarProgreso();

    if (palabrasEncontradas.length === PALABRAS.length) {
        terminarPartida();
    }

}


/* ========================================
   MARCAR PALABRAS ENCONTRADAS
======================================== */

function pintarEncontradas() {

    document.querySelectorAll(".celda").forEach(celda => {

        const clave = `${celda.dataset.fila}-${celda.dataset.columna}`;

        if (celdasEncontradas.has(clave)) {

            celda.classList.add("encontrada");
            celda.classList.remove("seleccionada");

        }

    });

}


/* ========================================
   ACTUALIZAR LISTA
======================================== */

function actualizarLista() {

    PALABRAS.forEach(palabra => {

        const elemento = document.getElementById("palabra-" + palabra);

        if (palabrasEncontradas.includes(palabra)) {

            elemento.classList.add("encontrada");
            elemento.querySelector(".estado").textContent = "✓";

        }

    });

}


/* ========================================
   ACTUALIZAR ESTADÍSTICAS
======================================== */

function actualizarEstadisticas() {

    puntuacionHTML.textContent = puntuacion;
    rachaHTML.textContent = racha;
    mejorRachaHTML.textContent = Math.max(mejorRacha, recordRacha);
    recordHTML.textContent = record;

}


/* ========================================
   ACTUALIZAR PROGRESO
======================================== */

function actualizarProgreso() {

    const total = PALABRAS.length;
    const encontradas = palabrasEncontradas.length;

    const porcentaje = Math.round((encontradas / total) * 100);

    contadorPalabras.textContent = `${encontradas} / ${total}`;
    porcentajeHTML.textContent = porcentaje + "%";

    barraProgreso.style.width = porcentaje + "%";

}


/* ========================================
   FINALIZAR PARTIDA
======================================== */

function terminarPartida() {

    partidaTerminada = true;

    puntuacion += PUNTOS_COMPLETAR;

    if (puntuacion > record) {

        record = puntuacion;
        localStorage.setItem("sopaRecord", record);

    }

    actualizarEstadisticas();

    puntosFinales.textContent = puntuacion;

    mensajeFinal.textContent =
        `Tu mejor racha en esta partida fue de ${mejorRacha} palabras consecutivas.`;

    resultado.hidden = false;

    mensaje.textContent = "¡Has completado el desafío!";

    resultado.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


/* ========================================
   INICIAR PARTIDA
======================================== */

function iniciarPartida() {

    crearMatriz();

    palabrasEncontradas = [];

    puntuacion = 0;
    racha = 0;
    mejorRacha = 0;

    seleccionInicial = null;
    seleccionActual = [];

    partidaTerminada = false;
    arrastrando = false;

    celdasEncontradas.clear();

    resultado.hidden = true;

    PALABRAS.forEach(palabra => {

        if (!colocarPalabra(palabra)) {
            console.error("No se pudo colocar:", palabra);
        }

    });

    rellenarMatriz();

    generarTablero();
    generarLista();

    actualizarEstadisticas();
    actualizarProgreso();

    mensaje.textContent = "¡Encuentra tu primera palabra!";

}


/* ========================================
   BOTONES
======================================== */

document.getElementById("reiniciar").addEventListener("click", iniciarPartida);

document.getElementById("jugar-otra-vez").addEventListener("click", iniciarPartida);


/* ========================================
   CARGAR RÉCORDS
======================================== */

mejorRachaHTML.textContent = recordRacha;
recordHTML.textContent = record;


/* ========================================
   INICIAR JUEGO
======================================== */

iniciarPartida();