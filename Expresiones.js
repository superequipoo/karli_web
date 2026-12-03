(() => {
  "use strict";

  const KEY_USED = "expresiones3_usados_v1";
  const KEY_COUNT = "expresiones3_contador_v1";

  const el = {
    type: document.getElementById("tipo-reto"),
    question: document.getElementById("pregunta"),
    instruction: document.getElementById("instruccion"),
    number: document.getElementById("reto-numero"),
    form: document.getElementById("formulario-reto"),
    answer: document.getElementById("respuesta"),
    result: document.getElementById("resultado"),
    explanation: document.getElementById("explicacion-reto"),
    count: document.getElementById("contador"),
    next: document.getElementById("nuevo-reto"),
    steps: document.getElementById("ver-pasos")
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

  el.count.textContent = count;

  function saveProgress() {
    try {
      localStorage.setItem(KEY_USED, JSON.stringify([...used]));
      localStorage.setItem(KEY_COUNT, String(count));
    } catch {
      // El ejercicio sigue funcionando aunque el navegador no permita guardar.
    }
    el.count.textContent = count;
  }

  function makeEvaluation() {
    const a = randomInt(1, 6);
    const b = randomInt(-8, 8);
    const c = randomInt(-10, 10);
    const x = randomInt(-5, 5);
    const answer = a * x * x + b * x + c;
    const bTerm = b < 0 ? `− ${Math.abs(b)}x` : `+ ${b}x`;
    const cTerm = c < 0 ? `− ${Math.abs(c)}` : `+ ${c}`;

    return {
      id: `evaluar-${a}-${b}-${c}-${x}`,
      type: "EVALUACIÓN DE POLINOMIOS",
      question: `Calcula ${a}x² ${bTerm} ${cTerm} cuando x = ${x}.`,
      instruction: "Sustituye x por el valor indicado y escribe el resultado.",
      answer,
      steps: [
        `Sustituimos x por ${x} en cada término.`,
        `Calculamos ${a}(${x})², ${b}(${x}) y la constante ${c}.`,
        `El resultado es ${answer}.`
      ]
    };
  }

  function makeLikeTerms() {
    const a = randomInt(2, 15);
    const b = randomInt(2, 15);
    const c = randomInt(1, Math.min(a, b));
    const answer = a + b - c;

    return {
      id: `semejantes-${a}-${b}-${c}`,
      type: "TÉRMINOS SEMEJANTES",
      question: `Simplifica ${a}x + ${b}x − ${c}x. ¿Cuál es el coeficiente de x?`,
      instruction: "Opera los coeficientes y escribe solo el número.",
      answer,
      steps: [
        "Todos los términos tienen la misma variable y exponente.",
        `Operamos los coeficientes: ${a} + ${b} − ${c} = ${answer}.`,
        `La expresión simplificada es ${answer}x.`
      ]
    };
  }

  function makeDistributive() {
    const a = randomInt(2, 8);
    const b = randomInt(1, 10);
    const c = randomInt(1, 10);
    const answer = a * b + a * c;

    return {
      id: `distributiva-${a}-${b}-${c}`,
      type: "PROPIEDAD DISTRIBUTIVA",
      question: `Desarrolla ${a}(${b} + ${c}) y calcula su valor.`,
      instruction: "Multiplica el factor exterior por cada término y escribe el resultado numérico.",
      answer,
      steps: [
        `Distribuimos ${a}: ${a}(${b}) + ${a}(${c}).`,
        `Calculamos los productos: ${a * b} + ${a * c}.`,
        `El resultado es ${answer}.`
      ]
    };
  }

  function makeSquareOfSum() {
    const a = randomInt(2, 12);
    const b = randomInt(1, 12);
    const answer = (a + b) ** 2;

    return {
      id: `cuadrado-suma-${a}-${b}`,
      type: "CUADRADO DE UN BINOMIO",
      question: `Calcula el valor de (${a} + ${b})² usando el cuadrado de un binomio.`,
      instruction: "Puedes elevar primero la suma o aplicar la identidad notable.",
      answer,
      steps: [
        `Usamos (a + b)² = a² + 2ab + b².`,
        `Sustituimos: ${a}² + 2(${a})(${b}) + ${b}².`,
        `El resultado es ${answer}.`
      ]
    };
  }

  const generators = [
    makeEvaluation,
    makeLikeTerms,
    makeDistributive,
    makeSquareOfSum
  ];

  function showExercise(exercise) {
    current = exercise;
    el.type.textContent = exercise.type;
    el.question.textContent = exercise.question;
    el.instruction.textContent = exercise.instruction;
    el.number.textContent = `Reto ${count}`;
    el.answer.value = "";
    el.result.textContent = "";
    el.result.className = "resultado";
    el.explanation.replaceChildren();
    el.explanation.hidden = true;
  }

  function nextExercise() {
    for (let attempt = 0; attempt < 2500; attempt += 1) {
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

    el.type.textContent = "SERIE COMPLETADA";
    el.question.textContent = "No encontramos otra pregunta diferente.";
    el.instruction.textContent =
      "Puedes borrar los datos guardados de este sitio para reiniciar el registro.";
    el.form.hidden = true;
    el.next.disabled = true;
    el.steps.disabled = true;
  }

  function parseNumber(value) {
    const cleaned = value.trim().replace(",", ".");
    if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return NaN;
    return Number(cleaned);
  }

  el.form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!current) return;

    const answer = parseNumber(el.answer.value);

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
  });

  el.steps.addEventListener("click", () => {
    if (!current) return;

    el.explanation.replaceChildren();
    current.steps.forEach((step, index) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = `${index + 1}. ${step}`;
      el.explanation.appendChild(paragraph);
    });
    el.explanation.hidden = false;
  });

  el.next.addEventListener("click", nextExercise);

  nextExercise();
})();