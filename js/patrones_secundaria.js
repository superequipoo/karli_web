(() => {
  "use strict";

  const KEY_USED = "patrones_secundaria_usados_v1";
  const KEY_COUNT = "patrones_secundaria_contador_v1";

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

  function makeIncreasingSequence() {
    const start = randomInt(1, 40);
    const step = randomInt(2, 9);
    const values = Array.from({ length: 4 }, (_, index) => start + step * index);
    const answer = start + step * 4;

    return {
      id: `suma-${start}-${step}`,
      type: "SUMA EL MISMO NÚMERO",
      question: `¿Qué número sigue? ${values.join(", ")}, …`,
      instruction: "Busca cuánto se suma de un número al siguiente.",
      answer,
      explanation: `Cada vez se suma ${step}. Entonces ${values[3]} + ${step} = ${answer}.`
    };
  }

  function makeDecreasingSequence() {
    const step = randomInt(2, 8);
    const start = randomInt(50, 100);
    const values = Array.from({ length: 4 }, (_, index) => start - step * index);
    const answer = start - step * 4;

    return {
      id: `resta-${start}-${step}`,
      type: "RESTA EL MISMO NÚMERO",
      question: `¿Qué número sigue? ${values.join(", ")}, …`,
      instruction: "Observa cuánto disminuyen los términos.",
      answer,
      explanation: `Cada vez se resta ${step}. Entonces ${values[3]} − ${step} = ${answer}.`
    };
  }

  function makeMultiplyingSequence() {
    const start = randomInt(2, 8);
    const factor = randomInt(2, 4);
    const values = Array.from({ length: 4 }, (_, index) => start * factor ** index);
    const answer = start * factor ** 4;

    return {
      id: `multiplica-${start}-${factor}`,
      type: "MULTIPLICA POR EL MISMO NÚMERO",
      question: `¿Qué número sigue? ${values.join(", ")}, …`,
      instruction: "Busca por cuánto se multiplica cada término.",
      answer,
      explanation: `Cada término se multiplica por ${factor}. Entonces ${values[3]} × ${factor} = ${answer}.`
    };
  }

  function makeSquareSequence() {
    const start = randomInt(1, 12);
    const values = Array.from({ length: 4 }, (_, index) => (start + index) ** 2);
    const nextBase = start + 4;
    const answer = nextBase ** 2;

    return {
      id: `cuadrados-${start}`,
      type: "CUADRADOS",
      question: `¿Qué número sigue? ${values.join(", ")}, …`,
      instruction: "Cada término es un número multiplicado por sí mismo.",
      answer,
      explanation: `Son cuadrados: ${start}², ${start + 1}², ${start + 2}², ${start + 3}². Sigue ${nextBase}² = ${answer}.`
    };
  }

  const generators = [
    makeIncreasingSequence,
    makeDecreasingSequence,
    makeMultiplyingSequence,
    makeSquareSequence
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
      "Puedes borrar los datos guardados de este sitio para empezar de nuevo.";
    el.form.hidden = true;
    el.next.disabled = true;
  }

  el.form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!current) return;

    const answer = Number(el.answer.value);

    if (!Number.isFinite(answer)) {
      el.result.textContent = "Escribe un número para continuar.";
      el.result.className = "resultado incorrecto";
      return;
    }

    if (answer === current.answer) {
      el.result.textContent = "¡Correcto! Encontraste la regla.";
      el.result.className = "resultado correcto";
    } else {
      el.result.textContent = "Aún no. Compara los términos e inténtalo otra vez.";
      el.result.className = "resultado incorrecto";
    }

    el.explanation.textContent = current.explanation;
    el.explanation.hidden = false;
  });

  el.next.addEventListener("click", nextExercise);

  nextExercise();
})();