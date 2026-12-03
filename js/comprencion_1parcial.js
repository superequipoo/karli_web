const ejercicios = [
  {
    id: "idea-biblioteca",
    habilidad: "IDEA PRINCIPAL",
    texto: "La biblioteca escolar amplió su horario durante el periodo de exámenes. Así, los estudiantes pueden consultar libros, estudiar en un espacio tranquilo y pedir orientación para encontrar información.",
    pregunta: "¿Cuál es la idea principal del fragmento?",
    opciones: [
      "La biblioteca ofrece más tiempo y recursos para apoyar a los estudiantes.",
      "Todos los estudiantes prefieren estudiar en casa.",
      "Los libros de la biblioteca solo se usan en los exámenes."
    ],
    correcta: 0,
    explicacion: "El fragmento reúne varios apoyos que ofrece la biblioteca durante los exámenes."
  },
  {
    id: "inferencia-lluvia",
    habilidad: "INFERENCIA",
    texto: "Al salir de la escuela, Laura vio que el cielo estaba oscuro. Abrió su mochila, sacó un paraguas y caminó hacia la parada del autobús.",
    pregunta: "¿Qué se puede inferir a partir de las acciones de Laura?",
    opciones: [
      "Laura piensa que probablemente lloverá.",
      "Laura perdió el autobús.",
      "Laura va a comprar una mochila."
    ],
    correcta: 0,
    explicacion: "El cielo oscuro y el paraguas son pistas que permiten pensar que Laura espera lluvia."
  },
  {
    id: "proposito-cartel",
    habilidad: "PROPÓSITO",
    texto: "Se informa a la comunidad que el viernes se realizará una jornada de vacunación en el centro de salud. El servicio será gratuito y atenderá de 9:00 a 14:00 horas.",
    pregunta: "¿Cuál es el propósito principal de este texto?",
    opciones: [
      "Narrar una experiencia en un centro de salud.",
      "Informar sobre una jornada de vacunación.",
      "Convencer a las personas de estudiar medicina."
    ],
    correcta: 1,
    explicacion: "El texto comunica datos concretos: fecha, lugar, costo y horario."
  },
  {
    id: "idea-arboles",
    habilidad: "IDEA PRINCIPAL",
    texto: "Los árboles de una ciudad proporcionan sombra y ayudan a disminuir el calor. También ofrecen refugio a algunas aves y pueden mejorar la calidad del aire.",
    pregunta: "¿Qué idea resume mejor el fragmento?",
    opciones: [
      "Los árboles urbanos aportan varios beneficios a la ciudad.",
      "Las aves construyen todos sus nidos en los árboles de la ciudad.",
      "El calor solo aparece en lugares donde no hay árboles."
    ],
    correcta: 0,
    explicacion: "La oración principal puede resumir los distintos beneficios mencionados."
  },
  {
    id: "pista-emocion",
    habilidad: "PISTAS DEL TEXTO",
    texto: "Cuando escuchó su nombre, Mateo respiró hondo, apretó las manos y caminó lentamente hacia el escenario.",
    pregunta: "¿Qué emoción podría sentir Mateo?",
    opciones: [
      "Nervios o preocupación.",
      "Aburrimiento porque está dormido.",
      "Enojo porque perdió un objeto."
    ],
    correcta: 0,
    explicacion: "Respirar hondo, apretar las manos y caminar lentamente son pistas de que quizá está nervioso."
  },
  {
    id: "vocabulario-contexto",
    habilidad: "SIGNIFICADO POR CONTEXTO",
    texto: "El camino era escarpado; por eso, los excursionistas avanzaron con cuidado entre las rocas y las pendientes.",
    pregunta: "En este contexto, ¿qué significa “escarpado”?",
    opciones: [
      "Lleno de subidas, pendientes o terreno difícil.",
      "Muy corto y completamente plano.",
      "Cubierto de agua y arena."
    ],
    correcta: 0,
    explicacion: "Las pistas “rocas”, “pendientes” y “avanzaron con cuidado” describen un terreno difícil."
  },
  {
    id: "proposito-opinion",
    habilidad: "PROPÓSITO",
    texto: "Considero que la escuela debería tener más áreas verdes. Estos espacios dan sombra y ofrecen un lugar agradable para descansar durante el recreo.",
    pregunta: "¿Qué busca principalmente quien escribió el fragmento?",
    opciones: [
      "Expresar una opinión y dar razones para apoyarla.",
      "Dar instrucciones para plantar un árbol.",
      "Contar una historia sobre las vacaciones."
    ],
    correcta: 0,
    explicacion: "La frase “Considero que” presenta una opinión, seguida de razones."
  },
  {
    id: "inferir-habito",
    habilidad: "INFERENCIA",
    texto: "Cada tarde, antes de comenzar la tarea, Inés coloca su teléfono en otra habitación y prepara sus cuadernos sobre el escritorio.",
    pregunta: "¿Qué se puede concluir sobre la rutina de Inés?",
    opciones: [
      "Busca reducir distracciones y organizarse para estudiar.",
      "No tiene cuadernos para hacer la tarea.",
      "Está preparando su teléfono para una llamada."
    ],
    correcta: 0,
    explicacion: "Apartar el teléfono y preparar los cuadernos son acciones que ayudan a concentrarse."
  },
  {
    id: "tema-migracion",
    habilidad: "TEMA",
    texto: "Algunas aves viajan largas distancias en ciertas épocas del año. Durante el recorrido buscan lugares con alimento y condiciones adecuadas para vivir.",
    pregunta: "¿Cuál es el tema general del fragmento?",
    opciones: [
      "La migración de algunas aves.",
      "La construcción de casas para las aves.",
      "La alimentación de las mascotas."
    ],
    correcta: 0,
    explicacion: "El texto habla del viaje estacional de algunas aves y de las razones para realizarlo."
  }
];

const CLAVE = "comprension-lectora-ejercicios-v1";
const contador = document.querySelector("#contador");
const habilidad = document.querySelector("#habilidad-reto");
const fragmento = document.querySelector("#fragmento");
const pregunta = document.querySelector("#pregunta");
const opciones = document.querySelector("#opciones");
const formulario = document.querySelector("#formulario");
const resultado = document.querySelector("#resultado");
const explicacion = document.querySelector("#explicacion");
const botonSiguiente = document.querySelector("#siguiente");

let ejercicioActual;
let numeroEjercicio = 0;

function leerVistos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || [];
  } catch {
    return [];
  }
}

function mostrarEjercicio() {
  const vistos = leerVistos();
  const disponibles = ejercicios.filter(ejercicio => !vistos.includes(ejercicio.id));

  if (disponibles.length === 0) {
    pregunta.textContent = "Ya resolviste todos los ejercicios disponibles.";
    fragmento.textContent = "";
    opciones.innerHTML = "";
    formulario.hidden = true;
    botonSiguiente.disabled = true;
    return;
  }

  ejercicioActual = disponibles[Math.floor(Math.random() * disponibles.length)];
  vistos.push(ejercicioActual.id);
  localStorage.setItem(CLAVE, JSON.stringify(vistos));
  numeroEjercicio++;

  contador.textContent = `LECTURA ${String(numeroEjercicio).padStart(2, "0")}`;
  habilidad.textContent = ejercicioActual.habilidad;
  fragmento.textContent = ejercicioActual.texto;
  pregunta.textContent = ejercicioActual.pregunta;
  resultado.textContent = "";
  resultado.className = "resultado";
  explicacion.textContent = "";

  opciones.innerHTML = ejercicioActual.opciones.map((opcion, indice) => `
    <label class="opcion">
      <input type="radio" name="respuesta" value="${indice}">
      <span>${opcion}</span>
    </label>
  `).join("");

  formulario.hidden = false;
  botonSiguiente.disabled = false;
}

formulario.addEventListener("submit", evento => {
  evento.preventDefault();

  const seleccion = document.querySelector('input[name="respuesta"]:checked');

  if (!seleccion) {
    resultado.textContent = "Elige una opción antes de comprobar.";
    resultado.className = "resultado incorrecto";
    return;
  }

  if (Number(seleccion.value) === ejercicioActual.correcta) {
    resultado.textContent = "¡Muy bien! Tu respuesta se apoya en el texto.";
    resultado.className = "resultado correcto";
  } else {
    resultado.textContent = "Esa opción no es la mejor respuesta. Revisa las pistas.";
    resultado.className = "resultado incorrecto";
  }

  explicacion.textContent = ejercicioActual.explicacion;
});

botonSiguiente.addEventListener("click", mostrarEjercicio);

mostrarEjercicio();