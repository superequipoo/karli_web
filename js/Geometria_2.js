(() => {
  "use strict";

  const CLAVE_MOSTRADOS = "geometria2_ejercicios_mostrados_v1";
  const CLAVE_CONTADOR = "geometria2_contador_v1";

  const el = {
    tipo: document.getElementById("tipo-reto"),
    pregunta: document.getElementById("pregunta"),
    instruccion: document.getElementById("instruccion"),
    unidad: document.getElementById("unidad-respuesta"),
    numero: document.getElementById("reto-numero"),
    formulario: document.getElementById("formulario-reto"),
    respuesta: document.getElementById("respuesta"),
    resultado: document.getElementById("resultado"),
    explicacion: document.getElementById("explicacion-reto"),
    contador: document.getElementById("contador"),
    nuevo: document.getElementById("nuevo-reto"),
    verPasos: document.getElementById("ver-pasos")
  };

  if (Object.values(el).some((nodo) => !nodo)) return;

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

  const mostrados = new Set(leerLista(CLAVE_MOSTRADOS));
  let contador = leerContador();
  let actual = null;

  el.contador.textContent = contador;

  function aleatorio(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function guardar() {
    try {
      localStorage.setItem(CLAVE_MOSTRADOS, JSON.stringify([...mostrados]));
      localStorage.setItem(CLAVE_CONTADOR, String(contador));
    } catch {
      // El ejercicio sigue funcionando aunque el navegador no permita guardar.
    }
    el.contador.textContent = contador;
  }

  function generarPendiente() {
    const x1 = aleatorio(-15, 15);
    const y1 = aleatorio(-15, 15);
    let diferenciaX = aleatorio(1, 10);
    const m = aleatorio(-6, 6);

    // Evita la pendiente cero para practicar cambios ascendentes y descendentes.
    const pendiente = m === 0 ? 1 : m;
    const x2 = x1 + diferenciaX;
    const y2 = y1 + pendiente * diferenciaX;

    return {
      id: `pendiente-${x1}-${y1}-${x2}-${y2}`,
      tipo: "PENDIENTE",
      pregunta: `Calcula la pendiente de la recta que pasa por A(${x1}, ${y1}) y B(${x2}, ${y2}).`,
      instruccion: "Escribe el valor numérico de m.",
      unidad: "m =",
      respuesta: pendiente,
      pasos: [
        `Usamos m = (y₂ − y₁) ÷ (x₂ − x₁).`,
        `Sustituimos: (${y2} − ${y1}) ÷ (${x2} − ${x1}).`,
        `Calculamos: ${pendiente}.`
      ]
    };
  }

  const triples = [
    [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25],
    [20, 21, 29], [12, 35, 37], [9, 40, 41], [28, 45, 53],
    [11, 60, 61], [16, 63, 65], [33, 56, 65], [48, 55, 73]
  ];

  function generarDistancia() {
    const [dxBase, dyBase, dBase] = triples[aleatorio(0, triples.length - 1)];
    const escala = aleatorio(1, 6);
    const x1 = aleatorio(-20, 20);
    const y1 = aleatorio(-20, 20);
    const signoX = Math.random() < 0.5 ? 1 : -1;
    const signoY = Math.random() < 0.5 ? 1 : -1;
    const x2 = x1 + signoX * dxBase * escala;
    const y2 = y1 + signoY * dyBase * escala;
    const respuesta = dBase * escala;

    return {
      id: `distancia-${x1}-${y1}-${x2}-${y2}`,
      tipo: "DISTANCIA ENTRE DOS PUNTOS",
      pregunta: `Calcula la distancia entre A(${x1}, ${y1}) y B(${x2}, ${y2}).`,
      instruccion: "Escribe el valor numérico de la distancia.",
      unidad: "unidades",
      respuesta,
      pasos: [
        "Usamos d = √[(x₂ − x₁)² + (y₂ − y₁)²].",
        `Las diferencias entre coordenadas tienen magnitudes ${Math.abs(x2 - x1)} y ${Math.abs(y2 - y1)}.`,
        `Aplicando Pitágoras, la distancia es ${respuesta} unidades.`
      ]
    };
  }

  function generarPuntoMedio() {
    const x1 = aleatorio(-30, 30);
    const y1 = aleatorio(-30, 30);
    const x2 = aleatorio(-30, 30);
    const y2 = aleatorio(-30, 30);
    const coordenada = Math.random() < 0.5 ? "x" : "y";
    const respuesta = coordenada === "x" ? (x1 + x2) / 2 : (y1 + y2) / 2;

    return {
      id: `medio-${x1}-${y1}-${x2}-${y2}-${coordenada}`,
      tipo: "PUNTO MEDIO",
      pregunta: `El punto medio de A(${x1}, ${y1}) y B(${x2}, ${y2}) es M. ¿Cuál es la coordenada ${coordenada} de M?`,
      instruccion: "Escribe solo el valor numérico de esa coordenada.",
      unidad: `${coordenada} =`,
      respuesta,
      pasos: [
        "Para el punto medio, promediamos las coordenadas correspondientes.",
        coordenada === "x"
          ? `Coordenada x: (${x1} + ${x2}) ÷ 2.`
          : `Coordenada y: (${y1} + ${y2}) ÷ 2.`,
        `La coordenada ${coordenada} de M es ${respuesta}.`
      ]
    };
  }

  function generarEcuacion() {
    const m = aleatorio(-8, 8) || 2;
    const b = aleatorio(-12, 12);
    const x = aleatorio(-10, 10);
    const respuesta = m * x + b;
    const signoB = b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`;

    return {
      id: `recta-${m}-${b}-${x}`,
      tipo: "ECUACIÓN DE LA RECTA",
      pregunta: `En y = ${m}x ${signoB}, calcula y cuando x = ${x}.`,
      instruccion: "Escribe el valor numérico de y.",
      unidad: "y =",
      respuesta,
      pasos: [
        `Sustituimos x por ${x}: y = ${m}(${x}) ${signoB}.`,
        `Multiplicamos: ${m * x} ${signoB}.`,
        `El valor de y es ${respuesta}.`
      ]
    };
  }

  const generadores = [
    generarPendiente,
    generarDistancia,
    generarPuntoMedio,
    generarEcuacion
  ];

  function mostrar(ejercicio) {
    actual = ejercicio;
    el.tipo.textContent = ejercicio.tipo;
    el.pregunta.textContent = ejercicio.pregunta;
    el.instruccion.textContent = ejercicio.instruccion;
    el.unidad.textContent = ejercicio.unidad;
    el.numero.textContent = `Reto ${contador}`;
    el.respuesta.value = "";
    el.resultado.textContent = "";
    el.resultado.className = "resultado";
    el.explicacion.replaceChildren();
    el.explicacion.hidden = true;
  }

  function siguiente() {
    for (let intento = 0; intento < 1500; intento += 1) {
      const generador = generadores[aleatorio(0, generadores.length - 1)];
      const candidato = generador();

      if (!mostrados.has(candidato.id)) {
        mostrados.add(candidato.id);
        contador += 1;
        guardar();
        mostrar(candidato);
        return;
      }
    }

    el.tipo.textContent = "SERIE COMPLETADA";
    el.pregunta.textContent = "No encontramos más preguntas diferentes.";
    el.instruccion.textContent =
      "Puedes borrar los datos guardados de este sitio para reiniciar el registro.";
    el.formulario.hidden = true;
    el.nuevo.disabled = true;
    el.verPasos.disabled = true;
  }

  function leerNumero(texto) {
    const limpio = texto.trim().replace(",", ".");
    if (!/^-?\d+(\.\d+)?$/.test(limpio)) return NaN;
    return Number(limpio);
  }

  el.formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!actual) return;

    const respuesta = leerNumero(el.respuesta.value);

    if (!Number.isFinite(respuesta)) {
      el.resultado.textContent = "Escribe una respuesta numérica.";
      el.resultado.className = "resultado incorrecto";
      return;
    }

    if (Math.abs(respuesta - actual.respuesta) < 0.011) {
      el.resultado.textContent = "¡Correcto! Buen trabajo.";
      el.resultado.className = "resultado correcto";
    } else {
      el.resultado.textContent = "Aún no. Revisa el procedimiento e inténtalo otra vez.";
      el.resultado.className = "resultado incorrecto";
    }
  });

  el.verPasos.addEventListener("click", () => {
    if (!actual) return;

    el.explicacion.replaceChildren();

    actual.pasos.forEach((paso, indice) => {
      const parrafo = document.createElement("p");
      parrafo.textContent = `${indice + 1}. ${paso}`;
      el.explicacion.appendChild(parrafo);
    });

    el.explicacion.hidden = false;
  });

  el.nuevo.addEventListener("click", siguiente);

  // Presenta un ejercicio nuevo cada vez que se abre la página.
  siguiente();
})();