(() => {
  "use strict";

  const KEY_USED = "formas_medidas_usados_v1";
  const KEY_COUNT = "formas_medidas_contador_v1";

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

  function makeRectanglePerimeter() {
    const length = randomInt(3, 20);
    const width = randomInt(2, 15);
    const answer = 2 * (length + width);

    return {
      id: `perimetro-${length}-${width}`,
      type: "PERÍMETRO",
      question: `Un rectángulo mide ${length} cm de largo y ${width} cm de ancho. ¿Cuál es su perímetro?`,
      instruction: "Suma sus cuatro lados. Escribe solo el número.",
      answer,
      explanation: `Tiene dos lados de ${length} cm y dos de ${width} cm. Calculamos 2 × ${length} + 2 × ${width} = ${answer} cm.`
    };
  }

  function makeRectangleArea() {
    const length = randomInt(3, 20);
    const width = randomInt(2, 15);
    const answer = length * width;

    return {
      id: `area-${length}-${width}`,
      type: "ÁREA DE UN RECTÁNGULO",
      question: `Un rectángulo mide ${length} cm de largo y ${width} cm de ancho. ¿Cuál es su área?`,
      instruction: "Multiplica largo por ancho. Escribe solo el número.",
      answer,
      explanation: `El área se calcula con largo × ancho: ${length} × ${width} = ${answer} cm².`
    };
  }

  function makeTriangleAngle() {
    const angleA = randomInt(25, 100);
    const angleB = randomInt(25, 170 - angleA);
    const answer = 180 - angleA - angleB;

    return {
      id: `angulo-triangulo-${angleA}-${angleB}`,
      type: "ÁNGULO DE UN TRIÁNGULO",
      question: `Dos ángulos de un triángulo miden ${angleA}° y ${angleB}°. ¿Cuánto mide el tercero?`,
      instruction: "Los tres ángulos de un triángulo suman 180°. Escribe el número.",
      answer,
      explanation: `Restamos los ángulos conocidos a 180°: 180 − ${angleA} − ${angleB} = ${answer}°.`
    };
  }

  function makeSquarePerimeter() {
    const side = randomInt(2, 25);
    const answer = side * 4;

    return {
      id: `perimetro-cuadrado-${side}`,
      type: "PERÍMETRO DE UN CUADRADO",
      question: `Un cuadrado tiene lados de ${side} cm. ¿Cuál es su perímetro?`,
      instruction: "Un cuadrado tiene cuatro lados iguales. Escribe el número.",
      answer,
      explanation: `Multiplicamos la medida del lado por 4: ${side} × 4 = ${answer} cm.`
    };
  }

  const generators = [
    makeRectanglePerimeter,
    makeRectangleArea,
    makeTriangleAngle,
    makeSquarePerimeter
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
      el.result.textContent = "¡Correcto! Buen cálculo.";
      el.result.className = "resultado correcto";
    } else {
      el.result.textContent = "Aún no. Revisa los datos e inténtalo otra vez.";
      el.result.className = "resultado incorrecto";
    }

    el.explanation.textContent = current.explanation;
    el.explanation.hidden = false;
  });

  el.next.addEventListener("click", nextExercise);

  nextExercise();
})();