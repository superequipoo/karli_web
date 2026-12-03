(() => {
  "use strict";

  const KEY_USED = "calcular_estrategia_usados_v1";
  const KEY_COUNT = "calcular_estrategia_contador_v1";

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
      // El ejercicio continúa aunque el navegador no permita guardar.
    }
  }

  function makeOrderExercise() {
    const a = randomInt(2, 12);
    const b = randomInt(2, 9);
    const c = randomInt(2, 12);
    const answer = a + b * c;

    return {
      id: `orden-${a}-${b}-${c}`,
      type: "ORDEN DE OPERACIONES",
      question: `Calcula ${a} + ${b} × ${c}.`,
      instruction: "Primero multiplica; después suma.",
      answer,
      explanation: `Primero ${b} × ${c} = ${b * c}. Después sumamos ${a}: el resultado es ${answer}.`
    };
  }

  function makeNegativeNumbersExercise() {
    const positive = randomInt(4, 20);
    const negative = randomInt(1, 18);
    const answer = positive - negative;

    return {
      id: `signos-${positive}-${negative}`,
      type: "NÚMEROS CON SIGNO",
      question: `¿Cuánto es ${positive} + (−${negative})?`,
      instruction: "Compara los valores y resta el menor del mayor.",
      answer,
      explanation: `Restamos ${negative} a ${positive}: ${positive} − ${negative} = ${answer}.`
    };
  }

  function makeFractionExercise() {
    // Los denominadores elegidos producen resultados decimales exactos.
    const denominatorA = [2, 4, 5, 8, 10][randomInt(0, 4)];
    const denominatorB = [2, 4, 5, 8, 10][randomInt(0, 4)];
    const numeratorA = randomInt(1, denominatorA - 1);
    const numeratorB = randomInt(1, denominatorB - 1);
    const answer = numeratorA / denominatorA + numeratorB / denominatorB;

    return {
      id: `fracciones-${numeratorA}-${denominatorA}-${numeratorB}-${denominatorB}`,
      type: "SUMA DE FRACCIONES",
      question: `Calcula ${numeratorA}/${denominatorA} + ${numeratorB}/${denominatorB}.`,
      instruction: "Escribe el resultado como número decimal. Puedes usar punto o coma.",
      answer,
      explanation: `Sumamos las fracciones. Como decimal: ${numeratorA}/${denominatorA} + ${numeratorB}/${denominatorB} = ${answer}.`
    };
  }

  function makePercentExercise() {
    const percent = [10, 20, 25, 50, 75][randomInt(0, 4)];
    const amount = randomInt(2, 20) * 4;
    const answer = (percent / 100) * amount;

    return {
      id: `porcentaje-${percent}-${amount}`,
      type: "PORCENTAJES",
      question: `¿Cuánto es el ${percent}% de ${amount}?`,
      instruction: `Convierte ${percent}% a decimal y multiplícalo por ${amount}.`,
      answer,
      explanation: `${percent}% = ${percent / 100}. Multiplicamos ${amount} × ${percent / 100} = ${answer}.`
    };
  }

  const generators = [
    makeOrderExercise,
    makeNegativeNumbersExercise,
    makeFractionExercise,
    makePercentExercise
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
      "Puedes borrar los datos guardados del sitio para volver a empezar.";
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
      el.result.textContent = "¡Correcto! Buen trabajo.";
      el.result.className = "resultado correcto";
    } else {
      el.result.textContent = "Aún no. Revisa los pasos e inténtalo otra vez.";
      el.result.className = "resultado incorrecto";
    }

    el.explanation.textContent = current.explanation;
    el.explanation.hidden = false;
  });

  el.next.addEventListener("click", nextExercise);

  nextExercise();
})();