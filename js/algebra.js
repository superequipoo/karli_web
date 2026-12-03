(() => {
  "use strict";

  const CLAVE_EJERCICIOS = "algebra_ejercicios_mostrados_v1";
  const CLAVE_CONTADOR = "algebra_contador_v1";

  const elementos = {
    tipo: document.getElementById("tipo-reto"),
    pregunta: document.getElementById("pregunta"),
    instruccion: document.getElementById("instruccion"),
    numero: document.getElementById("reto-numero"),
    formulario: document.getElementById("formulario-reto"),
    respuesta: document.getElementById("respuesta"),
    resultado: document.getElementById("resultado"),
    explicacion: document.getElementById("explicacion-reto"),
    contador: document.getElementById("contador"),
    nuevo: document.getElementById("nuevo-reto"),
    verPasos: document.getElementById("ver-pasos")
  };

  if (Object.values(elementos).some((elemento) => !elemento)) return;

  function leerLista(clave) {
    try {
      const valor = JSON.parse(localStorage.getItem(clave) || "[]");
      return Array.isArray(valor) ? valor : [];
    } catch {
      return [];
    }
  }

  function leerContador() {
    const valor = Number.parseInt(localStorage.getItem(CLAVE_CONTADOR) || "0", 10);
    return Number.isFinite(valor) && valor >= 0 ? valor : 0;
  }

  let mostrados = new Set(leerLista(CLAVE_EJERCICIOS));
  let contador = leerContador();
  let ejercicioActual = null;

  elementos.contador.textContent = contador;

  const generadores = [
    // Simplificación de términos semejantes: ax + bx
    () => {
      const a = numeroAleatorio(2, 12);
      const b = numeroAleatorio(2, 12);
      const respuesta = a + b;

      return {
        id: `semejantes-${a}-${b}`,
        tipo: "TÉRMINOS SEMEJANTES",
        pregunta: `Simplifica: ${a}x + ${b}x`,
        instruccion: "Escribe el coeficiente final; por ejemplo, 7x.",
        respuesta: `${respuesta}x`,
        pasos: [
          `Los dos términos tienen la misma variable: x.`,
          `Sumamos los coeficientes: ${a} + ${b} = ${respuesta}.`,
          `Resultado: ${respuesta}x.`
        ]
      };
    },

    // Sustitución de valores: ax + b, con x dado
    () => {
      const a = numeroAleatorio(2, 9);
      const x = numeroAleatorio(2, 9);
      const b = numeroAleatorio(1, 12);
      const respuesta = a * x + b;

      return {
        id: `sustitucion-${a}-${b}-${x}`,
        tipo: "SUSTITUCIÓN",
        pregunta: `Calcula ${a}x + ${b} cuando x = ${x}.`,
        instruccion: "Sustituye x por el valor dado y escribe el resultado numérico.",
        respuesta: String(respuesta),
        pasos: [
          `Sustituimos x por ${x}: ${a}(${x}) + ${b}.`,
          `Multiplicamos: ${a * x} + ${b}.`,
          `Sumamos: ${respuesta}.`
        ]
      };
    },

    // Ecuación de dos pasos: ax + b = c
    () => {
      const a = numeroAleatorio(2, 9);
      const respuestaX = numeroAleatorio(2, 12);
      const b = numeroAleatorio(1, 15);
      const c = a * respuestaX + b;

      return {
        id: `ecuacion-${a}-${b}-${c}`,
        tipo: "ECUACIÓN DE DOS PASOS",
        pregunta: `Resuelve: ${a}x + ${b} = ${c}`,
        instruccion: "Escribe el valor de x; por ejemplo, x = 4.",
        respuesta: `x=${respuestaX}`,
        pasos: [
          `Restamos ${b} en ambos lados: ${a}x = ${c - b}.`,
          `Dividimos ambos lados entre ${a}.`,
          `Resultado: x = ${respuestaX}.`,
          `Comprobación: ${a}(${respuestaX}) + ${b} = ${c}.`
        ]
      };
    },

    // Ecuación con resta: ax - b = c
    () => {
      const a = numeroAleatorio(2, 9);
      const respuestaX = numeroAleatorio(2, 12);
      const b = numeroAleatorio(1, 15);
      const c = a * respuestaX - b;

      return {
        id: `ecuacion-resta-${a}-${b}-${c}`,
        tipo: "ECUACIÓN CON RESTA",
        pregunta: `Resuelve: ${a}x − ${b} = ${c}`,
        instruccion: "Escribe el valor de x; por ejemplo, x = 4.",
        respuesta: `x=${respuestaX}`,
        pasos: [
          `Sumamos ${b} en ambos lados: ${a}x = ${c + b}.`,
          `Dividimos ambos lados entre ${a}.`,
          `Resultado: x = ${respuestaX}.`,
          `Comprobación: ${a}(${respuestaX}) − ${b} = ${c}.`
        ]
      };
    }
  ];

  function numeroAleatorio(minimo, maximo) {
    return Math.floor(Math.random() * (maximo - minimo + 1)) + minimo;
  }

  function guardarProgreso() {
    localStorage.setItem(CLAVE_EJERCICIOS, JSON.stringify([...mostrados]));
    localStorage.setItem(CLAVE_CONTADOR, String(contador));
    elementos.contador.textContent = contador;
  }

  function normalizar(texto) {
    return texto
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/×/g, "*");
  }

  function respuestaEsCorrecta(entrada, esperada) {
    const respuesta = normalizar(entrada);
    const correcta = normalizar(esperada);

    if (respuesta === correcta) return true;

    // Acepta tanto "4" como "x=4" cuando la respuesta esperada es x=4.
    const valorRespuesta = respuesta.replace(/^x=/, "");
    const valorCorrecto = correcta.replace(/^x=/, "");
    return valorRespuesta === valorCorrecto;
  }

  function mostrarEjercicio(ejercicio) {
    ejercicioActual = ejercicio;

    elementos.tipo.textContent = ejercicio.tipo;
    elementos.pregunta.textContent = ejercicio.pregunta;
    elementos.instruccion.textContent = ejercicio.instruccion;
    elementos.numero.textContent = `Reto ${contador}`;
    elementos.respuesta.value = "";
    elementos.resultado.textContent = "";
    elementos.resultado.className = "resultado";
    elementos.explicacion.hidden = true;
    elementos.explicacion.replaceChildren();
  }

  function crearExplicacion() {
    elementos.explicacion.replaceChildren();

    ejercicioActual.pasos.forEach((texto, indice) => {
      const parrafo = document.createElement("p");
      parrafo.textContent = `${indice + 1}. ${texto}`;
      elementos.explicacion.appendChild(parrafo);
    });

    elementos.explicacion.hidden = false;
  }

  function nuevoEjercicio() {
    // Cada generador tiene muchas combinaciones posibles. Probamos varias
    // hasta encontrar una que no esté guardada en el navegador.
    for (let intento = 0; intento < 500; intento += 1) {
      const generador = generadores[numeroAleatorio(0, generadores.length - 1)];
      const candidato = generador();

      if (!mostrados.has(candidato.id)) {
        mostrados.add(candidato.id);
        contador += 1;
        guardarProgreso();
        mostrarEjercicio(candidato);
        return;
      }
    }

    elementos.pregunta.textContent = "Se agotaron las combinaciones disponibles.";
    elementos.tipo.textContent = "FIN DE ESTA SERIE";
    elementos.instruccion.textContent =
      "Puedes borrar los datos guardados de este sitio en el navegador para empezar otra vez.";
    elementos.formulario.hidden = true;
    elementos.nuevo.disabled = true;
    elementos.verPasos.disabled = true;
  }

  elementos.formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    if (!ejercicioActual) return;

    const entrada = elementos.respuesta.value.trim();

    if (!entrada) {
      elementos.resultado.textContent = "Escribe una respuesta antes de revisarla.";
      elementos.resultado.className = "resultado incorrecto";
      return;
    }

    if (respuestaEsCorrecta(entrada, ejercicioActual.respuesta)) {
      elementos.resultado.textContent = "¡Correcto! Buen trabajo.";
      elementos.resultado.className = "resultado correcto";
    } else {
      elementos.resultado.textContent = "Todavía no. Revisa tus pasos e inténtalo otra vez.";
      elementos.resultado.className = "resultado incorrecto";
    }
  });

  elementos.nuevo.addEventListener("click", nuevoEjercicio);

  elementos.verPasos.addEventListener("click", () => {
    if (!ejercicioActual) return;
    crearExplicacion();
  });

  // Si el almacenamiento local está bloqueado, se informa en pantalla
  // y el ejercicio sigue funcionando durante esta visita.
  try {
    nuevoEjercicio();
  } catch {
    elementos.pregunta.textContent = "No se pudo guardar el progreso en este navegador.";
    elementos.instruccion.textContent =
      "Permite el almacenamiento del sitio para recordar los ejercicios mostrados.";
  }
})();