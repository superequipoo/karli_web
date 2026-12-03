(() => {
  "use strict";

  const KEY_USED = "funciones3_ejercicios_usados_v1";
  const KEY_COUNT = "funciones3_contador_v1";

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

  el.count.textContent = count;

  function saveProgress() {
    try {
      localStorage.setItem(KEY_USED, JSON.stringify([...used]));
      localStorage.setItem(KEY_COUNT, String(count));
    } catch {
      // La práctica sigue funcionando aunque no se pueda guardar el progreso.
    }
    el.count.textContent = count;
  }

  function makeLinearEvaluation() {
    const a = randomInt(2, 9);
    const b = randomInt(-12, 12);
    const x = randomInt(-8, 8);
    const answer = a * x + b;
    const signB = b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`;

    return {
      id: `lineal-${a}-${b}-${x}`,
      type: "EVALUACIÓN DE UNA FUNCIÓN LINEAL",
      question: `Si f(x) = ${a}x ${signB}, calcula f(${x}).`,
      instruction: "Sustituye x por el valor indicado y escribe el resultado.",
      answer,
      steps: [
        `Sustituimos x por ${x}: f(${x}) = ${a}(${x}) ${signB}.`,
        `Multiplicamos: ${a * x} ${signB}.`,
        `El resultado es ${answer}.`
      ]
    };
  }

  function makeQuadraticEvaluation() {
    const a = randomInt(1, 5);
    const b = randomInt(-8, 8);
    const c = randomInt(-10, 10);
    const x = randomInt(-5, 5);
    const answer = a * x * x + b * x + c;
    const signB = b < 0 ? `− ${Math.abs(b)}x` : `+ ${b}x`;
    const signC = c < 0 ? `− ${Math.abs(c)}` : `+ ${c}`;

    return {
      id: `cuadratica-${a}-${b}-${c}-${x}`,
      type: "EVALUACIÓN DE UNA FUNCIÓN CUADRÁTICA",
      question: `Si f(x) = ${a}x² ${signB} ${signC}, calcula f(${x}).`,
      instruction: "Sustituye x y escribe el resultado numérico.",
      answer,
      steps: [
        `Sustituimos x por ${x}: f(${x}) = ${a}(${x})² ${signB.replace("x", `(${x})`)} ${signC}.`,
        `Calculamos cada término y respetamos el orden de operaciones.`,
        `El resultado es ${answer}.`
      ]
    };
  }

  function makeLinearZero() {
    const root = randomInt(-12, 12);
    const a = randomInt(1, 9);
    const b = -a * root;
    const signB = b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`;

    return {
      id: `cero-lineal-${a}-${b}`,
      type: "CERO DE UNA FUNCIÓN",
      question: `Encuentra el cero de f(x) = ${a}x ${signB}.`,
      instruction: "Resuelve f(x) = 0 y escribe el valor de x.",
      answer: root,
      steps: [
        `Igualamos la función a cero: ${a}x ${signB} = 0.`,
        `Aislamos el término con x y dividimos entre ${a}.`,
        `El cero de la función es x = ${root}.`
      ]
    };
  }

  function makeQuadraticZero() {
    let root1 = randomInt(-9, 9);
    let root2 = randomInt(-9, 9);
    while (root2 === root1) root2 = randomInt(-9, 9);

    const b = -(root1 + root2);
    const c = root1 * root2;
    const signB = b < 0 ? `− ${Math.abs(b)}x` : `+ ${b}x`;
    const signC = c < 0 ? `− ${Math.abs(c)}` : `+ ${c}`;
    const answer = Math.min(root1, root2);

    return {
      id: `cero-cuadratico-${Math.min(root1, root2)}-${Math.max(root1, root2)}`,
      type: "CERO DE UNA FUNCIÓN CUADRÁTICA",
      question: `Encuentra el cero menor de f(x) = x² ${signB} ${signC}.`,
      instruction: "Factoriza o resuelve la ecuación y escribe el cero menor.",
      answer,
      steps: [
        `La función se factoriza como (x − ${root1})(x − ${root2}).`,
        `Igualamos cada factor a cero para obtener sus raíces.`,
        `El cero menor es ${answer}.`
      ]
    };
  }

  function makeComposition() {
    const a = randomInt(1, 5);
    const b = randomInt(-8, 8);
    const c = randomInt(1, 5);
    const d = randomInt(-8, 8);
    const x = randomInt(-6, 6);
    const inner = c * x + d;
    const answer = a * inner + b;
    const signB = b < 0 ? `− ${Math.abs(b)}` : `+ ${b}`;
    const signD = d < 0 ? `− ${Math.abs(d)}` : `+ ${d}`;

    return {
      id: `composicion-${a}-${b}-${c}-${d}-${x}`,
      type: "COMPOSICIÓN DE FUNCIONES",
      question: `Si f(x) = ${a}x ${signB} y g(x) = ${c}x ${signD}, calcula f(g(${x})).`,
      instruction: "Primero calcula g(${x}); luego sustituye ese resultado en f.",
      answer,
      steps: [
        `Primero: g(${x}) = ${c}(${x}) ${signD} = ${inner}.`,
        `Después: f(${inner}) = ${a}(${inner}) ${signB}.`,
        `La composición vale ${answer}.`
      ]
    };
  }

  const generators = [
    makeLinearEvaluation,
    makeQuadraticEvaluation,
    makeLinearZero,
    makeQuadraticZero,
    makeComposition
  ];

  function showExercise(exercise) {
    current = exercise;
    el.type.textContent = exercise.type;
    el.question.textContent = exercise.question;
    el.instruction.textContent = exercise.instruction.replace("${x}", "");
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