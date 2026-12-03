(() => {
  "use strict";

  const CLAVE_MOSTRADOS = "geometria_ejercicios_mostrados_v1";
  const CLAVE_CONTADOR = "geometria_contador_v1";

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
      // La práctica sigue funcionando aunque el navegador no permita guardar.
    }
    el.contador.textContent = contador;
  }

  function generarAngulo() {
    const a = aleatorio(25, 90);
    const b = aleatorio(25, 90);
    const respuesta = 180 - a - b;

    return {
      id: `angulo-${a}-${b}`,
      tipo: "ÁNGULOS DE UN TRIÁNGULO",
      pregunta: `Un triángulo tiene ángulos de ${a}° y ${b}°. ¿Cuánto mide el tercero?`,
      instruccion: "Escribe solo el número. La respuesta se mide en grados.",
      unidad: "°",
      respuesta,
      pasos: [
        "La suma de los ángulos interiores de un triángulo es 180°.",
        `Restamos los ángulos conocidos: 180 − ${a} − ${b}.`,
        `El ángulo faltante mide ${respuesta}°.`
      ]
    };
  }

  function generarArea() {
    const base = aleatorio(3, 40);
    const altura = aleatorio(2, 30);
    const respuesta = (base * altura) / 2;

    return {
      id: `area-${base}-${altura}`,
      tipo: "ÁREA DE UN TRIÁNGULO",
      pregunta: `Un triángulo tiene base ${base} cm y altura ${altura} cm. ¿Cuál es su área?`,
      instruccion: "Escribe el número en cm²; no hace falta escribir la unidad.",
      unidad: "cm²",
      respuesta,
      pasos: [
        "Usamos la fórmula: área = (base × altura) ÷ 2.",
        `Sustituimos: (${base} × ${altura}) ÷ 2.`,
        `El área es ${respuesta} cm².`
      ]
    };
  }

  // Triples pitagóricos conocidos. Sirven para practicar raíces exactas.
  const triples = [
    [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25],
    [20, 21, 29], [12, 35, 37], [9, 40, 41], [28, 45, 53],
    [11, 60, 61], [16, 63, 65], [33, 56, 65], [48, 55, 73],
    [13, 84, 85], [36, 77, 85], [39, 80, 89], [65, 72, 97]
  ];

  function generarPitagoras() {
    const [a, b, c] = triples[aleatorio(0, triples.length - 1)];
    const escala = aleatorio(1, 8);
    const x = a * escala;
    const y = b * escala;
    const hipotenusa = c * escala;

    return {
      id: `pitagoras-${x}-${y}`,
      tipo: "TEOREMA DE PITÁGORAS",
      pregunta: `Un triángulo rectángulo tiene catetos de ${x} cm y ${y} cm. ¿Cuánto mide la hipotenusa?`,
      instruccion: "Escribe solo el número. La respuesta se mide en centímetros.",
      unidad: "cm",
      respuesta: hipotenusa,
      pasos: [
        "Usamos la fórmula a² + b² = c².",
        `Sustituimos: ${x}² + ${y}² = c².`,
        `Calculamos: ${x * x} + ${y * y} = ${x * x + y * y}.`,
        `Sacamos la raíz cuadrada: c = ${hipotenusa} cm.`
      ]
    };
  }

  function generarDistancia() {
    const [dx, dy, distancia] = triples[aleatorio(0, triples.length - 1)];
    const escala = aleatorio(1, 5);
    const x1 = aleatorio(-20, 20);
    const y1 = aleatorio(-20, 20);
    const signoX = Math.random() < 0.5 ? 1 : -1;
    const signoY = Math.random() < 0.5 ? 1 : -1;
    const x2 = x1 + signoX * dx * escala;
    const y2 = y1 + signoY * dy * escala;
    const respuesta = distancia * escala;

    return {
      id: `distancia-${x1}-${y1}-${x2}-${y2}`,
      tipo: "DISTANCIA EN EL PLANO",
      pregunta: `Calcula la distancia entre A(${x1}, ${y1}) y B(${x2}, ${y2}).`,
      instruccion: "Escribe solo el número. Redondea a dos decimales si es necesario.",
      unidad: "unidades",
      respuesta,
      pasos: [
        "Usamos d = √[(x₂ − x₁)² + (y₂ − y₁)²].",
        `Las diferencias entre coordenadas tienen magnitudes ${Math.abs(x2 - x1)} y ${Math.abs(y2 - y1)}.`,
        `Calculamos la raíz de ${Math.abs(x2 - x1)}² + ${Math.abs(y2 - y1)}².`,
        `La distancia es ${respuesta} unidades.`
      ]
    };
  }

  const generadores = [
    generarAngulo,
    generarArea,
    generarPitagoras,
    generarDistancia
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
    // Se intenta encontrar una pregunta nueva en las combinaciones posibles.
    for (let intento = 0; intento < 1000; intento += 1) {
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

  function valorNumerico(texto) {
    const limpio = texto
      .trim()
      .replace(",", ".")
      .replace(/°|cm²|cm|unidades/gi, "")
      .trim();

    if (!/^-?\d+(\.\d+)?$/.test(limpio)) return NaN;
    return Number(limpio);
  }

  el.formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!actual) return;

    const respuesta = valorNumerico(el.respuesta.value);

    if (!Number.isFinite(respuesta)) {
      el.resultado.textContent = "Escribe una respuesta numérica.";
      el.resultado.className = "resultado incorrecto";
      return;
    }

    if (Math.abs(respuesta - actual.respuesta) < 0.011) {
      el.resultado.textContent = "¡Correcto! Buen trabajo.";
      el.resultado.className = "resultado correcto";
    } else {
      el.resultado.textContent = "Aún no. Revisa la fórmula y vuelve a intentarlo.";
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

  // Carga un ejercicio al abrir la página.
  siguiente();
})();