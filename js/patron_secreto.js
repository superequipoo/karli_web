(() => {
  "use strict";

  const KEY_USED = "patron_secreto_retos_v1";
  const KEY_COUNT = "patron_secreto_contador_v1";

  const el = {
    number: document.getElementById("numero-reto"),
    type: document.getElementById("tipo-reto"),
    question: document.getElementById("pregunta"),
    instruction: document.getElementById("instruccion"),
    form: document.getElementById("formulario"),
    answer: document.getElementById("respuesta"),
    result: document.getElementById("resultado"),
    explanation: document.getElementById("explicacion"),
    next: document.getElementById("nuevo-reto"),
    hintButton: document.getElementById("ver-pista"),
    hint: document.getElementById("pista")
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
  let hintIndex = 0;

  function saveProgress() {
    try {
      localStorage.setItem(KEY_USED, JSON.stringify([...used]));
      localStorage.setItem(KEY_COUNT, String(count));
    } catch {
      // El reto sigue funcionando si el navegador no permite guardar.
    }
  }

  function makeAddPattern() {
    const start = randomInt(1, 30);
    const step = randomInt(2, 9);
    const values = Array.from({ length: 4 }, (_, i) => start + step * i);
    const answer = start + step * 4;

    return {
      id: `suma-${start}-${step}`,
      type: "PATRÓN: SUMA",
      question: `${values.join(", ")}, ¿qué número sigue?`,
      instruction: "Descubre cuánto se suma en cada paso.",
      answer,
      hints: [
        "Compara el primer número con el segundo.",
        `La diferencia entre ellos es ${step}.`,
        `Suma ${step} al último número de la secuencia.`
      ],
      explanation: `La regla es sumar ${step}: ${values[3]} + ${step} = ${answer}.`
    };
  }

  function makeSubtractPattern() {
    const step = randomInt(2, 8);
    const start = randomInt(45, 100);
    const values = Array.from({ length: 4 }, (_, i) => start - step * i);
    const answer = start - step * 4;

    return {
      id: `resta-${start}-${step}`,
      type: "PATRÓN: RESTA",
      question: `${values.join(", ")}, ¿qué número sigue?`,
      instruction: "Observa cuánto disminuyen los números.",
      answer,
      hints: [
        "Mira si los números crecen o disminuyen.",
        `Cada número disminuye ${step}.`,
        `Resta ${step} al último número de la secuencia.`
      ],
      explanation: `La regla es restar ${step}: ${values[3]} − ${step} = ${answer}.`
    };
  }

  function makeMultiplyPattern() {
    const start = randomInt(2, 7);
    const factor = randomInt(2, 3);
    const values = Array.from({ length: 4 }, (_, i) => start * factor ** i);
    const answer = start * factor ** 4;

    return {
      id: `multiplica-${start}-${factor}`,
      type: "PATRÓN: MULTIPLICACIÓN",
      question: `${values.join(", ")}, ¿qué número sigue?`,
      instruction: "Busca por cuánto se multiplica cada término.",
      answer,
      hints: [
        "Compara cada número con el anterior.",
        `Cada término se multiplica por ${factor}.`,
        `Multiplica ${values[3]} por ${factor}.`
      ],
      explanation: `La regla es multiplicar por ${factor}: ${values[3]} × ${factor} = ${answer}.`
    };
  }

  function makeSquarePattern() {
    const start = randomInt(1, 12);
    const values = Array.from({ length: 4 }, (_, i) => (start + i) ** 2);
    const nextBase = start + 4;
    const answer = nextBase ** 2;

    return {
      id: `cuadrados-${start}`,
      type: "PATRÓN: NÚMEROS CUADRADOS",
      question: `${values.join(", ")}, ¿qué número sigue?`,
      instruction: "Observa que cada número se forma multiplicando un valor por sí mismo.",
      answer,
      hints: [
        "Escribe cada término como una multiplicación: 1×1, 2×2, etc.",
        `Los números que se elevan al cuadrado van desde ${start} en adelante.`,
        `El siguiente es ${nextBase} × ${nextBase}.`
      ],
      explanation: `La secuencia usa cuadrados consecutivos. Sigue ${nextBase} × ${nextBase} = ${answer}.`
    };
  }

  const generators = [
    makeAddPattern,
    makeSubtractPattern,
    makeMultiplyPattern,
    makeSquarePattern
  ];

  function display(challenge) {
    current = challenge;
    hintIndex = 0;

    el.number.textContent = `RETO ${String(count).padStart(2, "0")}`;
    el.type.textContent = challenge.type;
    el.question.textContent = challenge.question;
    el.instruction.textContent = challenge.instruction;
    el.answer.value = "";
    el.result.textContent = "";
    el.result.className = "resultado";
    el.explanation.textContent = "";
    el.explanation.hidden = true;
    el.hint.textContent = "";
    el.hintButton.textContent = "Ver una pista";
    el.hintButton.disabled = false;
  }

  function nextChallenge() {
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

    el.question.textContent = "Se acabaron los retos de esta serie.";
    el.instruction.textContent =
      "Puedes borrar los datos guardados del sitio para volver a empezar.";
    el.form.hidden = true;
    el.next.disabled = true;
    el.hintButton.disabled = true;
  }

  el.hintButton.addEventListener("click", () => {
    if (!current) return;

    if (hintIndex < current.hints.length) {
      el.hint.textContent = current.hints[hintIndex];
      hintIndex += 1;
    }

    if (hintIndex >= current.hints.length) {
      el.hintButton.textContent = "Pista completa";
      el.hintButton.disabled = true;
    }
  });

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
      el.result.textContent = "¡Correcto! Descubriste el patrón.";
      el.result.className = "resultado correcto";
    } else {
      el.result.textContent = "Todavía no. Observa otra vez cómo cambia la secuencia.";
      el.result.className = "resultado incorrecto";
    }

    el.explanation.textContent = current.explanation;
    el.explanation.hidden = false;
  });

  el.next.addEventListener("click", nextChallenge);

  nextChallenge();
})();