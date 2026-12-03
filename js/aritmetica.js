const formulario = document.querySelector("#quiz");
const resultado = document.querySelector("#resultado");
const preguntas = [...document.querySelectorAll(".pregunta")];

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  let aciertos = 0;

  preguntas.forEach((pregunta) => {
    const seleccion = pregunta.querySelector("input:checked");
    const correcta = seleccion?.value === pregunta.dataset.answer;

    pregunta.classList.toggle("correcta", correcta);
    pregunta.classList.toggle("incorrecta", !correcta);

    if (correcta) aciertos++;
  });

  resultado.textContent =
    `Obtuviste ${aciertos} de ${preguntas.length}. ` +
    (aciertos === preguntas.length
      ? "¡Excelente trabajo!"
      : "Revisa las respuestas marcadas e inténtalo otra vez.");

  resultado.classList.add("visible");
});

formulario.addEventListener("reset", () => {
  preguntas.forEach((pregunta) => {
    pregunta.classList.remove("correcta", "incorrecta");
  });

  resultado.textContent = "";
  resultado.classList.remove("visible");
});