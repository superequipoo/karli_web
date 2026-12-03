/* ========================================
   BANCO DE PALABRAS
======================================== */

const PALABRAS = [

    {
        palabra: "FOTOSINTESIS",
        categoria: "Biología",
        pista: "Proceso mediante el cual las plantas producen su alimento."
    },

    {
        palabra: "ECUACION",
        categoria: "Matemáticas",
        pista: "Igualdad matemática que contiene una o más incógnitas."
    },

    {
        palabra: "LITERATURA",
        categoria: "Lengua y comunicación",
        pista: "Arte que utiliza las palabras para crear obras escritas."
    },

    {
        palabra: "HISTORIA",
        categoria: "Ciencias sociales",
        pista: "Disciplina que estudia los acontecimientos del pasado."
    },

    {
        palabra: "GEOGRAFIA",
        categoria: "Ciencias sociales",
        pista: "Ciencia que estudia la superficie terrestre y sus características."
    },

    {
        palabra: "CELULA",
        categoria: "Biología",
        pista: "Unidad básica estructural y funcional de los seres vivos."
    },

    {
        palabra: "FRACCION",
        categoria: "Matemáticas",
        pista: "Representación de una parte de un todo."
    },

    {
        palabra: "METAFORA",
        categoria: "Literatura",
        pista: "Figura retórica que identifica una cosa con otra por semejanza."
    },

    {
        palabra: "PLANETA",
        categoria: "Astronomía",
        pista: "Cuerpo celeste que gira alrededor de una estrella."
    },

    {
        palabra: "ENERGIA",
        categoria: "Física",
        pista: "Capacidad de producir cambios o realizar un trabajo."
    },

    {
        palabra: "ADJETIVO",
        categoria: "Gramática",
        pista: "Palabra que describe o caracteriza al sustantivo."
    },

    {
        palabra: "ECOSISTEMA",
        categoria: "Biología",
        pista: "Conjunto de seres vivos y el entorno donde interactúan."
    },

    {
        palabra: "DEMOCRACIA",
        categoria: "Ciencias sociales",
        pista: "Sistema de gobierno en el que participa la ciudadanía."
    },

    {
        palabra: "PERIMETRO",
        categoria: "Matemáticas",
        pista: "Medida del contorno de una figura geométrica."
    },

    {
        palabra: "ORTOGRAFIA",
        categoria: "Lengua y comunicación",
        pista: "Conjunto de reglas para escribir correctamente."
    }

];


/* ========================================
   CONFIGURACIÓN
======================================== */

const PUNTOS_PALABRA = 100;
const MAX_ERRORES = 6;

const LETRAS = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";


/* ========================================
   ELEMENTOS HTML
======================================== */

const puntuacionHTML = document.getElementById("puntuacion");
const rachaHTML = document.getElementById("racha");
const mejorRachaHTML = document.getElementById("mejor-racha");
const recordHTML = document.getElementById("record");

const erroresHTML = document.getElementById("errores");
const vidasHTML = document.getElementById("vidas");

const palabraHTML = document.getElementById("palabra");
const tecladoHTML = document.getElementById("teclado");

const categoriaHTML = document.getElementById("categoria");
const pistaHTML = document.getElementById("pista");

const mensajeHTML = document.getElementById("mensaje");

const resultado = document.getElementById("resultado");
const resultadoIcono = document.getElementById("resultado-icono");
const resultadoTitulo = document.getElementById("resultado-titulo");
const resultadoDescripcion = document.getElementById("resultado-descripcion");
const puntosFinales = document.getElementById("puntos-finales");
const resultadoRacha = document.getElementById("resultado-racha");


/* ========================================
   VARIABLES
======================================== */

let palabraActual = "";
let palabraObjeto = null;

let letrasCorrectas = [];
let letrasIncorrectas = [];

let errores = 0;
let puntuacion = 0;
let racha = 0;
let mejorRacha = 0;

let partidaTerminada = false;

let palabrasUsadas = [];

let record = Number(localStorage.getItem("ahorcadoRecord")) || 0;
let recordRacha = Number(localStorage.getItem("ahorcadoMejorRacha")) || 0;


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
   ELEGIR PALABRA ALEATORIA
======================================== */

function elegirPalabra() {

    let disponibles = PALABRAS.filter(
        item => !palabrasUsadas.includes(item.palabra)
    );

    if (disponibles.length === 0) {

        palabrasUsadas = [];
        disponibles = [...PALABRAS];

    }

    const indice = Math.floor(Math.random() * disponibles.length);

    palabraObjeto = disponibles[indice];

    palabraActual = palabraObjeto.palabra;

    palabrasUsadas.push(palabraActual);

}


/* ========================================
   MOSTRAR PALABRA
======================================== */

function mostrarPalabra() {

    palabraHTML.innerHTML = "";

    for (const letra of palabraActual) {

        const espacio = document.createElement("span");

        espacio.className = "letra";

        espacio.textContent = letrasCorrectas.includes(letra)
            ? letra
            : "";

        palabraHTML.appendChild(espacio);

    }

}


/* ========================================
   CREAR TECLADO
======================================== */

function crearTeclado() {

    tecladoHTML.innerHTML = "";

    for (const letra of LETRAS) {

        const boton = document.createElement("button");

        boton.className = "tecla";
        boton.textContent = letra;
        boton.type = "button";

        boton.addEventListener("click", () => seleccionarLetra(letra, boton));

        tecladoHTML.appendChild(boton);

    }

}


/* ========================================
   SELECCIONAR LETRA
======================================== */

function seleccionarLetra(letra, boton) {

    if (partidaTerminada) return;

    if (
        letrasCorrectas.includes(letra) ||
        letrasIncorrectas.includes(letra)
    ) {
        return;
    }

    boton.disabled = true;

    if (palabraActual.includes(letra)) {

        letrasCorrectas.push(letra);

        boton.classList.add("correcta");

        mensajeHTML.textContent = "¡Muy bien! Esa letra sí aparece. ✦";

        mostrarPalabra();

        comprobarVictoria();

    } else {

        letrasIncorrectas.push(letra);

        errores++;

        boton.classList.add("incorrecta");

        mensajeHTML.textContent = "Esa letra no está en la palabra. ¡Intenta otra!";

        actualizarErrores();

        if (errores >= MAX_ERRORES) {
            terminarPartida(false);
        }

    }

}


/* ========================================
   ACTUALIZAR ERRORES Y VIDAS
======================================== */

function actualizarErrores() {

    erroresHTML.textContent = errores;

    const partes = document.querySelectorAll(".parte");

    partes.forEach(parte => {

        const numero = Number(parte.dataset.parte);

        parte.classList.toggle("visible", numero <= errores);

    });

    const corazones = vidasHTML.querySelectorAll("span");

    corazones.forEach((corazon, indice) => {

        corazon.classList.toggle("perdida", indice < errores);

    });

}


/* ========================================
   COMPROBAR VICTORIA
======================================== */

function comprobarVictoria() {

    const todasEncontradas = [...palabraActual].every(
        letra => letrasCorrectas.includes(letra)
    );

    if (todasEncontradas) {
        terminarPartida(true);
    }

}


/* ========================================
   FINALIZAR RONDA
======================================== */

function terminarPartida(gano) {

    if (partidaTerminada) return;

    partidaTerminada = true;

    if (gano) {

        puntuacion += PUNTOS_PALABRA;

        racha++;

        if (racha > mejorRacha) {
            mejorRacha = racha;
        }

        if (puntuacion > record) {

            record = puntuacion;

            localStorage.setItem("ahorcadoRecord", record);

        }

        if (mejorRacha > recordRacha) {

            recordRacha = mejorRacha;

            localStorage.setItem("ahorcadoMejorRacha", recordRacha);

        }

        resultadoIcono.textContent = "🏆";
        resultadoTitulo.textContent = "¡Palabra descubierta!";
        resultadoDescripcion.textContent =
            `¡Felicidades! Adivinaste ${palabraActual} y ganaste ${PUNTOS_PALABRA} puntos.`;

        mensajeHTML.textContent = "¡Excelente trabajo! Has ganado esta ronda.";

    } else {

        racha = 0;

        resultadoIcono.textContent = "📚";
        resultadoTitulo.textContent = "¡Sigue aprendiendo!";
        resultadoDescripcion.textContent =
            `La palabra correcta era ${palabraActual}. ¡Inténtalo con otra!`;

        mensajeHTML.textContent = "Se terminaron tus oportunidades.";

    }

    actualizarEstadisticas();

    puntosFinales.textContent = puntuacion;

    resultadoRacha.textContent =
        `Tu racha actual es de ${racha} victorias consecutivas.`;

    resultado.hidden = false;

    resultado.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    tecladoHTML.querySelectorAll("button").forEach(boton => {
        boton.disabled = true;
    });

}


/* ========================================
   INICIAR NUEVA RONDA
======================================== */

function nuevaPartida() {

    errores = 0;

    letrasCorrectas = [];
    letrasIncorrectas = [];

    partidaTerminada = false;

    resultado.hidden = true;

    elegirPalabra();

    categoriaHTML.textContent = palabraObjeto.categoria;

    pistaHTML.textContent = palabraObjeto.pista;

    mostrarPalabra();

    crearTeclado();

    actualizarErrores();

    mensajeHTML.textContent = "¡Selecciona una letra para comenzar!";

}


/* ========================================
   BOTONES
======================================== */

document.getElementById("nueva-partida").addEventListener("click", nuevaPartida);

document.getElementById("siguiente-palabra").addEventListener("click", nuevaPartida);


/* ========================================
   CARGAR RÉCORDS
======================================== */

mejorRachaHTML.textContent = recordRacha;
recordHTML.textContent = record;


/* ========================================
   INICIAR JUEGO
======================================== */

actualizarEstadisticas();
nuevaPartida();