(() => {
  "use strict";

  const KEY_USED = "funciones_graficas_usados_v1";
  const KEY_COUNT = "funciones_graficas_contador_v1";

  const el = {
    number: document.getElementById("numero-reto"),
    type: document.getElementById("tipo-reto"),
    question: document.getElementById("pregunta"),
    instruction: document.getElementById("instruccion"),
    form: document.getElementById("formulario"),
    answer: document.getElementById("respuesta"),
    result: document.getElementById("resultado"),
    explanation: document.getElementById("explicacion"),
    next: document.getElementById("nuevo-reto")
  };

  if (Object.values(el).some((node) => !node)) return;

  function readUsed() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY_USED) || "[]");
      return Array.isArray(saved) ? saved : [];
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

  function saveProgress() {
    try {
      localStorage.setItem(KEY_USED, JSON.stringify([...used]));
      localStorage.setItem(KEY_COUNT, String(count));
    } catch {
      // La práctica continúa aunque el navegador no permita guardar.
    }
  }

  function makeEvaluation() {
    const m = randomInt(-6, 6) || 2;
    const b = randomInt(-12, 12);
    const x = randomInt(-8, 8);
    const answer = m * x + b;
    const sign = b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`;

    return {
      id: `evaluar-${m}-${b}-${x}`,
      type: "EVALUAR UNA FUNCIÓN",
      question: `Si f(x) = ${m}x ${sign}, ¿cuánto vale f(${x})?`,
      instruction: "Sustituye x por el valor indicado y calcula.",
      answer,
      explanation: `Sustituimos x por ${x}: f(${x}) = ${m}(${x}) ${sign}. El resultado es ${answer}.`
    };
  }

  function makeSlope() {
    const x1 = randomInt(-10, 10);
    const y1 = randomInt(-10, 10);
    const dx = randomInt(1, 8);
    const m = randomInt(-6, 6) || 2;
    const x2 = x1 + dx;
    const y2 = y1 + m * dx;

    return {
      id: `pendiente-${x1}-${y1}-${x2}-${y2}`,
      type: "PENDIENTE DE UNA RECTA",
      question: `Calcula la pendiente entre los puntos (${x1}, ${y1}) y (${x2}, ${y2}).`,
      instruction: "Usa m = (y₂ − y₁) ÷ (x₂ − x₁).",
      answer: m,
      explanation: `m = (${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${m}.`
    };
  }

  function makeIntercept() {
    const root = randomInt(-12, 12);
    const m = randomInt(1, 8);
    const b = -m * root;
    const sign = b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`;

    return {
      id: `cero-${m}-${b}`,
      type: "CERO DE UNA FUNCIÓN LINEAL",
      question: `Para f(x) = ${m}x ${sign}, ¿en qué valor de x la gráfica cruza el eje x?`,
      instruction: "En el eje x, y = 0. Escribe el valor de x.",
      answer: root,
      explanation: `Igualamos la función a cero: 0 = ${m}x ${sign}. Al despejar, x = ${root}.`
    };
  }

  function makeQuadraticEvaluation() {
    const a = randomInt(1, 5);
    const b = randomInt(-8, 8);
    const c = randomInt(-10, 10);
    const x = randomInt(-5, 5);
    const answer = a * x * x + b * x + c;
    const termB = b < 0 ? `− ${Math.abs(b)}x` : `+ ${b}x`;
    const termC = c < 0 ? `− ${Math.abs(c)}` : `+ ${c}`;

    return {
      id: `cuadratica-${a}-${b}-${c}-${x}`,
      type: "EVALUAR UNA FUNCIÓN CUADRÁTICA",
      question: `Si f(x) = ${a}x² ${termB} ${termC}, calcula f(${x}).`,
      instruction: "Sustituye x y respeta el orden de las operaciones.",
      answer,
      explanation: `Sustituimos x = ${x}: f(${x}) = ${a}(${x})² ${termB.replace("x", `(${x})`)} ${termC}. El resultado es ${answer}.`
    };
  }

  const generators = [
    makeEvaluation,
    makeSlope,
    makeIntercept,
    makeQuadraticEvaluation
  ];

  function display(exercise) {
    current = exercise;
    el.number.textContent = `ACTIVIDAD ${String(count).padStart(2, "0")}`;
    el.type.textContent = exercise.type;
    el.question.textContent = exercise.question;
    el.instruction.textContent = exercise.instruction;
    el.answer.value = "";
    el.result.textContent = "";
    el.result.className = "resultado";
    el.explanation.textContent = "";
    el.explanation.hidden = true;
  }

  function nextExercise() {
    for (let attempt = 0; attempt < 2000; attempt += 1) {
      const generator = generators[randomInt(0, generators.length - 1)];
      const candidate = generator();

      if (!used.has(candidate.id)) {
        used.add(candidate.id);
        count += 1;
        saveProgress();
        display(candidate);
        return;
      }
    }

    el.question.textContent = "Se agotaron las combinaciones disponibles.";
    el.instruction.textContent =
      "Puedes borrar los datos guardados de este sitio para reiniciar la lista.";
    el.form.hidden = true;
    el.next.disabled = true;
  }

  el.form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!current) return;

    const answer = Number(el.answer.value);

    if (!Number.isFinite(answer)) {
      el.result.textContent = "Escribe un valor numérico.";
      el.result.className = "resultado incorrecto";
      return;
    }

    if (Math.abs(answer - current.answer) < 0.000001) {
      el.result.textContent = "¡Correcto! Buen análisis.";
      el.result.className = "resultado correcto";
    } else {
      el.result.textContent = "Aún no. Revisa la regla y vuelve a intentarlo.";
      el.result.className = "resultado incorrecto";
    }

    el.explanation.textContent = current.explanation;
    el.explanation.hidden = false;
  });

  el.next.addEventListener("click", nextExercise);

  nextExercise();
})();