document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formulario-ortografia");
    const resultado = document.getElementById("resultado");
    const botonReiniciar = document.getElementById("reiniciar");

    const preguntas = document.querySelectorAll(".pregunta");

    // COMPROBAR RESPUESTAS
    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        let correctas = 0;
        let respondidas = 0;

        preguntas.forEach(function (pregunta) {

            const respuestaCorrecta = pregunta.dataset.answer;

            const seleccionada = pregunta.querySelector(
                'input[type="radio"]:checked'
            );

            pregunta.classList.remove("correcta", "incorrecta");

            if (seleccionada) {

                respondidas++;

                if (seleccionada.value === respuestaCorrecta) {

                    correctas++;
                    pregunta.classList.add("correcta");

                } else {

                    pregunta.classList.add("incorrecta");

                }

            }

        });


        // EVITAR CALIFICAR SI FALTAN RESPUESTAS
        if (respondidas < preguntas.length) {

            resultado.classList.add("visible");

            resultado.innerHTML = `
                <h3>¡Todavía faltan respuestas!</h3>

                <p>
                    Has contestado ${respondidas} de ${preguntas.length}
                    preguntas. Completa todas para conocer tu resultado.
                </p>
            `;

            return;

        }


        // CALCULAR RESULTADO
        const total = preguntas.length;

        const porcentaje = Math.round((correctas / total) * 100);

        let mensaje = "";

        if (porcentaje === 100) {

            mensaje = "¡Excelente! Dominas muy bien las reglas ortográficas.";

        } else if (porcentaje >= 75) {

            mensaje = "¡Muy bien! Tienes buenos conocimientos de ortografía.";

        } else if (porcentaje >= 50) {

            mensaje = "¡Vas por buen camino! Sigue practicando.";

        } else {

            mensaje = "No te preocupes. Repasa las lecciones e inténtalo nuevamente.";

        }


        // MOSTRAR RESULTADO
        resultado.innerHTML = `
            <h3>¡Ejercicios completados!</h3>

            <span class="puntuacion">
                ${correctas} / ${total}
            </span>

            <p>
                Obtuviste ${porcentaje}% de respuestas correctas.
            </p>

            <p>
                ${mensaje}
            </p>
        `;

        resultado.classList.add("visible");

        resultado.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });


    // REINICIAR EJERCICIOS
    botonReiniciar.addEventListener("click", function () {

        formulario.reset();

        preguntas.forEach(function (pregunta) {

            pregunta.classList.remove("correcta", "incorrecta");

        });

        resultado.innerHTML = `
            <h3>Tu resultado aparecerá aquí</h3>

            <p>
                Responde todas las preguntas y comprueba
                cuánto has aprendido.
            </p>
        `;

        resultado.classList.remove("visible");

        formulario.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

});