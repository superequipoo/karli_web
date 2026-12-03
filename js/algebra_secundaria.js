(() => {
  "use strict";

  const KEY_USED = "algebra_secundaria_usados_v1";
  const KEY_COUNT = "algebra_secundaria_contador_v1";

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
      // El ejercicio sigue funcionando si el navegador no permite guardar.
    }
  }

  function makePattern() {
    const start = randomInt(1, 30);
    const step = randomInt(2, 9);
    const values = Array.from({ length: 4 }, (_, index) => start + step * index);
    const answer = start + step * 4;

    return {
      id: `patron-${start}-${step}`,
      type: "PATRÓN NUMÉRICO",
      question: `${values.join(", ")}, ¿qué número sigue?`,
      instruction: "Encuentra cuánto se suma de un término al siguiente.",
      answer,
      explanation: `Cada término aumenta en ${step}. Sumamos ${step} al último: ${values[3]} + ${step} = ${answer}.`
    };
  }

  function makeExpression() {
    const multiplier = randomInt(2, 8);
    const constant = randomInt(1, 12);
    const x = randomInt(1, 10);
    const answer = multiplier * x + constant;

    return {
      id: `expresion-${multiplier}-${constant}-${x}`,
      type: "EVALUAR UNA EXPRESIÓN",
      question: `Calcula ${multiplier}x + ${constant} cuando x = ${x}.`,
      instruction: "Sustituye la x por el número indicado y resuelve.",
      answer,
      explanation: `Sustituimos x por ${x}: ${multiplier} × ${x} + ${constant} = ${multiplier * x} + ${constant} = ${answer}.`
    };
  }

  function makeEquation() {
    const x = randomInt(1, 15);
    const addend = randomInt(2, 12);
    const total = x + addend;

    return {
      id: `ecuacion-${x}-${addend}`,
      type: "ECUACIÓN SENCILLA",
      question: `Resuelve x + ${addend} = ${total}. ¿Cuánto vale x?`,
      instruction: "Piensa qué número más el valor indicado da el total.",
      answer: x,
      explanation: `Restamos ${addend} a ambos lados: x = ${total} − ${addend} = ${x}.`
    };
  }

  function makeDoubleEquation() {
    const x = randomInt(1, 12);
    const multiplier = randomInt(2, 6);
    const addend = randomInt(1, 10);
    const total = multiplier * x + addend;

    return {
      id: `ecuacion-doble-${x}-${multiplier}-${addend}`,
      type: "ECUACIÓN DE DOS PASOS",
      question: `Resuelve ${multiplier}x + ${addend} = ${total}. ¿Cuánto vale x?`,
      instruction: "Primero resta el número que está solo y luego divide.",
      answer: x,
      explanation: `Restamos ${addend}: ${multiplier}x = ${total - addend}. Dividimos entre ${multiplier}: x = ${x}.`
    };
  }

  const generators = [
    makePattern,
    makeExpression,
    makeEquation,
    makeDoubleEquation
  ];

  function display(exercise) {
    current = exercise;
    el.number.textContent = `EJERCICIO ${String(count).padStart(2, "0")}`;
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
      "Puedes borrar los datos guardados del sitio para empezar de nuevo.";
    el.form.hidden = true;
    el.next.disabled = true;
  }

  el.form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!current) return;

    const answer = Number(el.answer.value);

    if (!Number.isFinite(answer)) {
      el.result.textContent = "Escribe una respuesta numérica.";
      el.result.className = "resultado incorrecto";
      return;
    }

    if (Math.abs(answer - current.answer) < 0.000001) {
      el.result.textContent = "¡Correcto! Encontraste la regla.";
      el.result.className = "resultado correcto";
    } else {
      el.result.textContent = "Aún no. Revisa el patrón o los pasos.";
      el.result.className = "resultado incorrecto";
    }

    el.explanation.textContent = current.explanation;
    el.explanation.hidden = false;
  });

  el.next.addEventListener("click", nextExercise);

  nextExercise();
})();