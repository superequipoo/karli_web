document.addEventListener("DOMContentLoaded", function () {

    const pista = document.getElementById("pista");
    const carrusel = document.getElementById("carrusel");

    const btnIzq = document.getElementById("btn-izq");
    const btnDer = document.getElementById("btn-der");

    const contenedorPuntos = document.getElementById("puntos");

    if (!pista || !carrusel || !btnIzq || !btnDer || !contenedorPuntos) {
        return;
    }

    const diapositivas = Array.from(
        pista.querySelectorAll(".diapositiva")
    );

    let indiceActual = 0;

    const total = diapositivas.length;

    // CREAR LOS INDICADORES
    function crearPuntos() {

        contenedorPuntos.innerHTML = "";

        diapositivas.forEach((diapositiva, indice) => {

            const punto = document.createElement("button");

            punto.type = "button";
            punto.classList.add("punto");

            punto.setAttribute(
                "aria-label",
                `Ir al género ${indice + 1}`
            );

            punto.addEventListener("click", function () {
                mostrarDiapositiva(indice);
            });

            contenedorPuntos.appendChild(punto);

        });

    }


    // MOSTRAR DIAPOSITIVA
    function mostrarDiapositiva(indice) {

        if (indice < 0 || indice >= total) {
            return;
        }

        indiceActual = indice;

        pista.style.transform =
            `translateX(-${indiceActual * 100}%)`;

        // ACTUALIZAR PUNTOS
        const puntos = contenedorPuntos.querySelectorAll(".punto");

        puntos.forEach((punto, i) => {

            punto.classList.toggle(
                "activo",
                i === indiceActual
            );

        });

        // ACTUALIZAR FLECHAS
        btnIzq.disabled = indiceActual === 0;
        btnDer.disabled = indiceActual === total - 1;

    }


    // BOTÓN ANTERIOR
    btnIzq.addEventListener("click", function () {

        mostrarDiapositiva(indiceActual - 1);

    });


    // BOTÓN SIGUIENTE
    btnDer.addEventListener("click", function () {

        mostrarDiapositiva(indiceActual + 1);

    });


    // MOVIMIENTO CON TECLADO
    document.addEventListener("keydown", function (event) {

        if (event.key === "ArrowRight") {
            mostrarDiapositiva(indiceActual + 1);
        }

        if (event.key === "ArrowLeft") {
            mostrarDiapositiva(indiceActual - 1);
        }

    });


    // DESLIZAR EN CELULAR
    let inicioX = 0;
    let finalX = 0;

    carrusel.addEventListener("touchstart", function (event) {

        inicioX = event.changedTouches[0].screenX;

    }, { passive: true });


    carrusel.addEventListener("touchend", function (event) {

        finalX = event.changedTouches[0].screenX;

        const diferencia = inicioX - finalX;

        if (Math.abs(diferencia) < 50) {
            return;
        }

        if (diferencia > 0) {
            mostrarDiapositiva(indiceActual + 1);
        } else {
            mostrarDiapositiva(indiceActual - 1);
        }

    }, { passive: true });


    // INICIAR
    crearPuntos();
    mostrarDiapositiva(0);

});