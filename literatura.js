/* =====================================
   EJERCICIOS DE LITERATURA
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formulario-literatura");
    const resultado = document.getElementById("resultado");

    if (!formulario || !resultado) {
        return;
    }

    /* =====================================
       CALIFICAR RESPUESTAS
    ===================================== */

    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        const preguntas = formulario.querySelectorAll(".pregunta");

        let correctas = 0;
        let contestadas = 0;

        preguntas.forEach(function (pregunta) {

            const respuestaCorrecta = pregunta.dataset.answer;

            const seleccionada = pregunta.querySelector(
                'input[type="radio"]:checked'
            );

            pregunta.classList.remove("correcta", "incorrecta");

            if (seleccionada) {

                contestadas++;

                if (seleccionada.value === respuestaCorrecta) {

                    correctas++;
                    pregunta.classList.add("correcta");

                } else {

                    pregunta.classList.add("incorrecta");

                }

            } else {

                pregunta.classList.add("incorrecta");

            }

        });


        /* =====================================
           VERIFICAR QUE TODAS ESTÉN CONTESTADAS
        ===================================== */

        if (contestadas < preguntas.length) {

            resultado.innerHTML = `
                <h3>¡Todavía falta un poco!</h3>
                <p>
                    Has contestado ${contestadas} de ${preguntas.length}
                    preguntas. Completa todas para conocer tu resultado.
                </p>
            `;

            resultado.classList.add("visible");

            resultado.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            return;
        }


        /* =====================================
           CALCULAR CALIFICACIÓN
        ===================================== */

        const porcentaje = Math.round(
            (correctas / preguntas.length) * 100
        );

        let mensaje = "";

        if (porcentaje === 100) {

            mensaje = "¡Excelente! Dominas los temas de literatura.";

        } else if (porcentaje >= 80) {

            mensaje = "¡Muy buen trabajo! Tienes un gran conocimiento.";

        } else if (porcentaje >= 60) {

            mensaje = "¡Vas por buen camino! Sigue practicando.";

        } else {

            mensaje = "No te desanimes. Repasa los temas e inténtalo nuevamente.";

        }


        /* =====================================
           MOSTRAR RESULTADO
        ===================================== */

        resultado.innerHTML = `
            <h3>¡Ejercicio terminado!</h3>

            <div class="calificacion">
                ${porcentaje}%
            </div>

            <p>
                Obtuviste ${correctas} respuestas correctas
                de ${preguntas.length}.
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


    /* =====================================
       REINICIAR EJERCICIO
    ===================================== */

    formulario.addEventListener("reset", function () {

        setTimeout(function () {

            const preguntas = formulario.querySelectorAll(".pregunta");

            preguntas.forEach(function (pregunta) {

                pregunta.classList.remove("correcta", "incorrecta");

            });

            resultado.innerHTML = "";
            resultado.classList.remove("visible");

        }, 0);

    });

});