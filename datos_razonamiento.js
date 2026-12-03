(() => {
  "use strict";

  const KEY_USED = "datos_razonamiento_usados_v1";
  const KEY_COUNT = "datos_razonamiento_contador_v1";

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
      // La práctica sigue funcionando si el navegador no permite guardar.
    }
    el.count.textContent = count;
  }

  function makeDataSet(length = 5) {
    return Array.from({ length }, () => randomInt(1, 30));
  }

  function makeMean() {
    const data = makeDataSet();
    const sum = data.reduce((total, value) => total + value, 0);
    const answer = sum / data.length;

    return {
      id: `media-${data.join("-")}`,
      type: "MEDIA",
      question: `Calcula la media de estos datos: ${data.join(", ")}.`,
      instruction: "Suma los valores y divide entre la cantidad de datos. Usa punto o coma decimal.",
      answer,
      steps: [
        `Sumamos los datos: ${data.join(" + ")} = ${sum}.`,
        `Hay ${data.length} datos.`,
        `Dividimos ${sum} entre ${data.length}: la media es ${answer}.`
      ]
    };
  }

  function makeMedian() {
    const data = makeDataSet();
    const sorted = [...data].sort((a, b) => a - b);
    const middle = sorted[Math.floor(sorted.length / 2)];

    return {
      id: `mediana-${data.join("-")}`,
      type: "MEDIANA",
      question: `Encuentra la mediana de estos datos: ${data.join(", ")}.`,
      instruction: "Ordena los datos y escribe el valor central.",
      answer: middle,
      steps: [
        `Ordenamos los datos: ${sorted.join(", ")}.`,
        `Como hay ${sorted.length} datos, tomamos el que queda en el centro.`,
        `La mediana es ${middle}.`
      ]
    };
  }

  function makeRange() {
    const data = makeDataSet();
    const minimum = Math.min(...data);
    const maximum = Math.max(...data);
    const answer = maximum - minimum;

    return {
      id: `rango-${data.join("-")}`,
      type: "RANGO",
      question: `Calcula el rango de estos datos: ${data.join(", ")}.`,
      instruction: "Resta el valor menor al valor mayor.",
      answer,
      steps: [
        `El valor menor es ${minimum} y el mayor es ${maximum}.`,
        `Restamos máximo − mínimo: ${maximum} − ${minimum}.`,
        `El rango es ${answer}.`
      ]
    };
  }

  function makeProbability() {
    const possible = [4, 5, 8, 10, 20, 25, 50, 100][randomInt(0, 7)];
    const favorable = randomInt(1, possible - 1);
    const percent = (favorable / possible) * 100;

    return {
      id: `probabilidad-${favorable}-${possible}`,
      type: "PROBABILIDAD",
      question: `Hay ${possible} resultados igualmente posibles y ${favorable} son favorables. ¿Cuál es la probabilidad en porcentaje?`,
      instruction: "Calcula favorables ÷ posibles × 100. Escribe solo el número, sin el signo %.",
      unit: "%",
      answer: percent,
      steps: [
        `La probabilidad es ${favorable} ÷ ${possible}.`,
        `Convertimos a porcentaje: (${favorable} ÷ ${possible}) × 100.`,
        `La probabilidad es ${percent}%.`
      ]
    };
  }

  const generators = [makeMean, makeMedian, makeRange, makeProbability];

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
    // Intenta encontrar una combinación que no esté guardada en este navegador.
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
    el.question.textContent = "No encontramos otra pregunta distinta.";
    el.instruction.textContent =
      "Puedes borrar los datos guardados de este sitio para iniciar otra vez.";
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
      el.result.textContent = "Aún no. Revisa el procedimiento e inténtalo otra vez.";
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

  // Muestra un ejercicio al abrir la página.
  nextExercise();
})();