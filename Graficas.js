(() => {
  "use strict";

  const KEY_USED = "graficas3_ejercicios_v1";
  const KEY_COUNT = "graficas3_contador_v1";

  const el = {
    number: document.getElementById("numero-reto"),
    question: document.getElementById("pregunta"),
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
      // La práctica puede continuar si el navegador no permite guardar.
    }
  }

  function makeEvaluation() {
    const slope = randomInt(-6, 6) || 2;
    const intercept = randomInt(-12, 12);
    const x = randomInt(-8, 8);
    const answer = slope * x + intercept;
    const sign = intercept < 0
      ? `− ${Math.abs(intercept)}`
      : `+ ${intercept}`;

    return {
      id: `evaluar-${slope}-${intercept}-${x}`,
      question: `La gráfica representa y = ${slope}x ${sign}. ¿Qué valor de y corresponde a x = ${x}?`,
      answer,
      explanation: `Sustituye x por ${x}: y = ${slope}(${x}) ${sign}. Al calcular, y = ${answer}.`
    };
  }

  function makeYIntercept() {
    const slope = randomInt(-7, 7) || 3;
    const intercept = randomInt(-15, 15);
    const sign = intercept < 0
      ? `− ${Math.abs(intercept)}`
      : `+ ${intercept}`;

    return {
      id: `interseccion-y-${slope}-${intercept}`,
      question: `Una recta tiene la ecuación y = ${slope}x ${sign}. ¿Cuál es su intersección con el eje y?`,
      answer: intercept,
      explanation: `En y = mx + b, la intersección con el eje y es b. Aquí b = ${intercept}.`
    };
  }

  function makeXIntercept() {
    const slope = randomInt(1, 8);
    const xIntercept = randomInt(-12, 12);
    const intercept = -slope * xIntercept;
    const sign = intercept < 0
      ? `− ${Math.abs(intercept)}`
      : `+ ${intercept}`;

    return {
      id: `interseccion-x-${slope}-${intercept}`,
      question: `La recta es y = ${slope}x ${sign}. ¿En qué valor de x cruza el eje x?`,
      answer: xIntercept,
      explanation: `En el eje x, y = 0. Resolvemos 0 = ${slope}x ${sign}; por tanto, x = ${xIntercept}.`
    };
  }

  function makeSlope() {
    const x1 = randomInt(-10, 10);
    const y1 = randomInt(-10, 10);
    const deltaX = randomInt(1, 8);
    const slope = randomInt(-6, 6) || 2;
    const x2 = x1 + deltaX;
    const y2 = y1 + slope * deltaX;

    return {
      id: `pendiente-${x1}-${y1}-${x2}-${y2}`,
      question: `Calcula la pendiente de la recta que pasa por (${x1}, ${y1}) y (${x2}, ${y2}).`,
      answer: slope,
      explanation: `Usamos m = (y₂ − y₁) ÷ (x₂ − x₁). Entonces m = (${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${slope}.`
    };
  }

  const generators = [
    makeEvaluation,
    makeYIntercept,
    makeXIntercept,
    makeSlope
  ];

  function showExercise(exercise) {
    current = exercise;
    el.number.textContent = `RETO ${String(count).padStart(2, "0")}`;
    el.question.textContent = exercise.question;
    el.answer.value = "";
    el.result.textContent = "";
    el.result.className = "resultado";
    el.explanation.textContent = "";
  }

  function nextExercise() {
    for (let attempt = 0; attempt < 2000; attempt += 1) {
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

    el.question.textContent =
      "Se agotaron las combinaciones disponibles en esta serie.";
    el.explanation.textContent =
      "Puedes borrar los datos guardados de este sitio para comenzar de nuevo.";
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
      el.result.textContent = "¡Correcto! Tu lectura de la gráfica es adecuada.";
      el.result.className = "resultado correcto";
    } else {
      el.result.textContent = "Aún no. Revisa los datos y vuelve a intentarlo.";
      el.result.className = "resultado incorrecto";
    }

    el.explanation.textContent = current.explanation;
  });

  el.next.addEventListener("click", nextExercise);

  nextExercise();
})();