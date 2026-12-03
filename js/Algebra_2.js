(() => {
  "use strict";

  const KEY_USED = "algebra2_ejercicios_usados_v1";
  const KEY_COUNT = "algebra2_contador_v1";

  const el = {
    tipo: document.getElementById("tipo-reto"),
    pregunta: document.getElementById("pregunta"),
    instruccion: document.getElementById("instruccion"),
    unidad: document.getElementById("unidad-respuesta"),
    numero: document.getElementById("reto-numero"),
    formulario: document.getElementById("formulario-reto"),
    respuesta: document.getElementById("respuesta"),
    resultado: document.getElementById("resultado"),
    pasos: document.getElementById("explicacion-reto"),
    contador: document.getElementById("contador"),
    nuevo: document.getElementById("nuevo-reto"),
    verPasos: document.getElementById("ver-pasos")
  };

  if (Object.values(el).some((item) => !item)) return;

  function readUsed() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY_USED) || "[]");
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  const used = new Set(readUsed());
  let count = Number.parseInt(localStorage.getItem(KEY_COUNT) || "0", 10);
  if (!Number.isFinite(count) || count < 0) count = 0;

  let current = null;
  el.contador.textContent = count;

  function saveProgress() {
    try {
      localStorage.setItem(KEY_USED, JSON.stringify([...used]));
      localStorage.setItem(KEY_COUNT, String(count));
    } catch {
      // El ejercicio funciona aunque el navegador no permita guardar el avance.
    }
    el.contador.textContent = count;
  }

  function makeEvaluation() {
    const a = randomInt(1, 8);
    const b = randomInt(-9, 9);
    const c = randomInt(-12, 12);
    const x = randomInt(-6, 6);
    const answer = a * x * x + b * x + c;
    const signB = b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`;
    const signC = c < 0 ? `− ${Math.abs(c)}` : `+ ${c}`;

    return {
      id: `eval-${a}-${b}-${c}-${x}`,
      type: "EVALUACIÓN DE UN POLINOMIO",
      question: `Calcula ${a}x² ${signB}x ${signC} cuando x = ${x}.`,
      instruction: "Sustituye x y escribe el resultado numérico.",
      answer,
      steps: [
        `Sustituimos x por ${x}: ${a}(${x})² ${signB}(${x}) ${signC}.`,
        `Calculamos cada término: ${a * x * x} ${b * x >= 0 ? "+" : "−"} ${Math.abs(b * x)} ${c >= 0 ? "+" : "−"} ${Math.abs(c)}.`,
        `Resultado: ${answer}.`
      ]
    };
  }

  function makeLinearEquation() {
    const a = randomInt(2, 9);
    const x = randomInt(-10, 10);
    const b = randomInt(-15, 15);
    const rightSide = a * x + b;
    const signB = b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`;

    return {
      id: `linear-${a}-${b}-${rightSide}`,
      type: "ECUACIÓN LINEAL",
      question: `Resuelve ${a}x ${signB} = ${rightSide}. ¿Cuánto vale x?`,
      instruction: "Escribe el valor numérico de x.",
      answer: x,
      steps: [
        `Restamos ${b} en ambos lados para aislar el término con x.`,
        `Dividimos ambos lados entre ${a}.`,
        `La solución es x = ${x}.`
      ]
    };
  }

  function makeQuadraticEquation() {
    // Construye (x - r1)(x - r2) = 0 para tener raíces enteras conocidas.
    const r1 = randomInt(-9, 9);
    let r2 = randomInt(-9, 9);
    while (r2 === r1) r2 = randomInt(-9, 9);

    const b = -(r1 + r2);
    const c = r1 * r2;
    const signB = b < 0 ? `− ${Math.abs(b)}x` : `+ ${b}x`;
    const signC = c < 0 ? `− ${Math.abs(c)}` : `+ ${c}`;
    const answer = Math.min(r1, r2);

    return {
      id: `quad-${Math.min(r1, r2)}-${Math.max(r1, r2)}`,
      type: "ECUACIÓN CUADRÁTICA",
      question: `Resuelve x² ${signB} ${signC} = 0. Escribe la raíz menor.`,
      instruction: "Factoriza el trinomio y escribe solo la raíz menor.",
      answer,
      steps: [
        `Buscamos dos números cuyo producto sea ${c} y cuya suma sea ${b}.`,
        `La factorización es (x ${r1 < 0 ? "+" : "−"} ${Math.abs(r1)})(x ${r2 < 0 ? "+" : "−"} ${Math.abs(r2)}) = 0.`,
        `Las raíces son ${r1} y ${r2}; la raíz menor es ${answer}.`
      ]
    };
  }

  function makeLikeTerms() {
    const a = randomInt(2, 20);
    const b = randomInt(2, 20);
    const c = randomInt(1, Math.min(a, b));
    const answer = a + b - c;

    return {
      id: `terms-${a}-${b}-${c}`,
      type: "TÉRMINOS SEMEJANTES",
      question: `Simplifica ${a}x + ${b}x − ${c}x. ¿Cuál es el coeficiente de x?`,
      instruction: "Suma y resta los coeficientes; escribe solo el número.",
      answer,
      steps: [
        "Los tres términos tienen la misma variable y el mismo exponente.",
        `Operamos los coeficientes: ${a} + ${b} − ${c}.`,
        `La expresión simplificada es ${answer}x; el coeficiente es ${answer}.`
      ]
    };
  }

  const generators = [
    makeEvaluation,
    makeLinearEquation,
    makeQuadraticEquation,
    makeLikeTerms
  ];

  function showExercise(exercise) {
    current = exercise;
    el.tipo.textContent = exercise.type;
    el.pregunta.textContent = exercise.question;
    el.instruccion.textContent = exercise.instruction;
    el.unidad.textContent = "";
    el.numero.textContent = `Reto ${count}`;
    el.respuesta.value = "";
    el.resultado.textContent = "";
    el.resultado.className = "resultado";
    el.pasos.replaceChildren();
    el.pasos.hidden = true;
  }

  function nextExercise() {
    for (let attempt = 0; attempt < 1500; attempt += 1) {
      const generator = generators[randomInt(0, generators.length - 1)];
      const candidate = generator();

      if (!used.has(candidate.id)) {
        used.add(candidate.id);
        count += 1;
        saveProgress();
        showExercise(candidate);
        return;
      }
    }

    el.tipo.textContent = "SERIE COMPLETADA";
    el.pregunta.textContent = "Se agotaron las combinaciones disponibles.";
    el.instruccion.textContent =
      "Puedes borrar los datos guardados de este sitio para reiniciar el registro.";
    el.formulario.hidden = true;
    el.nuevo.disabled = true;
    el.verPasos.disabled = true;
  }

  function showSteps() {
    if (!current) return;

    el.pasos.replaceChildren();
    current.steps.forEach((step, index) => {
      const p = document.createElement("p");
      p.textContent = `${index + 1}. ${step}`;
      el.pasos.appendChild(p);
    });
    el.pasos.hidden = false;
  }

  el.formulario.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!current) return;

    const value = Number(el.respuesta.value.trim().replace(",", "."));

    if (!Number.isFinite(value)) {
      el.resultado.textContent = "Escribe una respuesta numérica.";
      el.resultado.className = "resultado incorrecto";
      return;
    }

    if (Math.abs(value - current.answer) < 0.000001) {
      el.resultado.textContent = "¡Correcto! Buen trabajo.";
      el.resultado.className = "resultado correcto";
    } else {
      el.resultado.textContent = "Aún no. Revisa los pasos e inténtalo otra vez.";
      el.resultado.className = "resultado incorrecto";
    }
  });

  el.nuevo.addEventListener("click", nextExercise);
  el.verPasos.addEventListener("click", showSteps);

  nextExercise();
})();