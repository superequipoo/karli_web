(() => {
  "use strict";

  const KEY_USED = "figuras_relaciones_usados_v1";
  const KEY_COUNT = "figuras_relaciones_contador_v1";

  const el = {
    type: document.getElementById("tipo-reto"),
    question: document.getElementById("pregunta"),
    instruction: document.getElementById("instruccion"),
    unit: document.getElementById("unidad-respuesta"),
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
      // El ejercicio funciona aunque el navegador no permita guardar el avance.
    }
    el.count.textContent = count;
  }

  function makeTriangleAngle() {
    const angleA = randomInt(25, 100);
    const angleB = randomInt(25, 170 - angleA);
    const answer = 180 - angleA - angleB;

    return {
      id: `angulo-${angleA}-${angleB}`,
      type: "ÁNGULOS DE UN TRIÁNGULO",
      question: `Dos ángulos de un triángulo miden ${angleA}° y ${angleB}°. ¿Cuánto mide el tercero?`,
      instruction: "Escribe el número de grados, sin el símbolo °.",
      unit: "°",
      answer,
      steps: [
        "Los ángulos interiores de un triángulo suman 180°.",
        `Restamos los ángulos conocidos: 180 − ${angleA} − ${angleB}.`,
        `El tercer ángulo mide ${answer}°.`
      ]
    };
  }

  const triples = [
    [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25],
    [20, 21, 29], [12, 35, 37], [9, 40, 41], [28, 45, 53]
  ];

  function makePythagoras() {
    const [legA, legB, hypotenuse] = triples[randomInt(0, triples.length - 1)];
    const scale = randomInt(1, 8);
    const a = legA * scale;
    const b = legB * scale;
    const answer = hypotenuse * scale;

    return {
      id: `pitagoras-${a}-${b}`,
      type: "TEOREMA DE PITÁGORAS",
      question: `Un triángulo rectángulo tiene catetos de ${a} cm y ${b} cm. ¿Cuánto mide la hipotenusa?`,
      instruction: "Escribe el valor numérico en centímetros.",
      unit: "cm",
      answer,
      steps: [
        "Usamos la relación a² + b² = c².",
        `Sustituimos: ${a}² + ${b}² = c².`,
        `Calculamos: ${a * a} + ${b * b} = ${a * a + b * b}.`,
        `La raíz cuadrada de ${a * a + b * b} es ${answer}; esa es la hipotenusa.`
      ]
    };
  }

  function makeSimilarSide() {
    const original = randomInt(2, 20);
    const scale = randomInt(2, 6);
    const answer = original * scale;

    return {
      id: `semejanza-${original}-${scale}`,
      type: "FIGURAS SEMEJANTES",
      question: `Una figura se amplía con razón ${scale}. Si un lado medía ${original} cm, ¿cuánto mide el lado correspondiente en la nueva figura?`,
      instruction: "Multiplica la longitud original por la razón de semejanza.",
      unit: "cm",
      answer,
      steps: [
        `La razón de semejanza es ${scale}.`,
        `Multiplicamos la longitud original: ${original} × ${scale}.`,
        `El lado correspondiente mide ${answer} cm.`
      ]
    };
  }

  function makeRectangleArea() {
    const base = randomInt(3, 30);
    const height = randomInt(2, 25);
    const answer = base * height;

    return {
      id: `area-rectangulo-${base}-${height}`,
      type: "ÁREA DE UN RECTÁNGULO",
      question: `Un rectángulo mide ${base} cm de base y ${height} cm de altura. ¿Cuál es su área?`,
      instruction: "Multiplica base por altura y escribe el valor numérico.",
      unit: "cm²",
      answer,
      steps: [
        "El área de un rectángulo se calcula con A = base × altura.",
        `Sustituimos: A = ${base} × ${height}.`,
        `El área es ${answer} cm².`
      ]
    };
  }

  const generators = [
    makeTriangleAngle,
    makePythagoras,
    makeSimilarSide,
    makeRectangleArea
  ];

  function showExercise(exercise) {
    current = exercise;
    el.type.textContent = exercise.type;
    el.question.textContent = exercise.question;
    el.instruction.textContent = exercise.instruction;
    el.unit.textContent = exercise.unit || "";
    el.number.textContent = `Reto ${count}`;
    el.answer.value = "";
    el.result.textContent = "";
    el.result.className = "resultado";
    el.explanation.replaceChildren();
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
      el.result.textContent = "Aún no. Revisa la relación e inténtalo otra vez.";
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

  // Carga una pregunta al abrir la página.
  nextExercise();
})();