document.addEventListener("DOMContentLoaded", function () {

    const carruseles = document.querySelectorAll("[data-carousel]");

    carruseles.forEach(function (carrusel) {

        const pista = carrusel.querySelector("[data-track]");
        const tarjetas = Array.from(pista.children);

        const anterior = carrusel.querySelector("[data-prev]");
        const siguiente = carrusel.querySelector("[data-next]");

        const contenedorIndicadores =
            carrusel.parentElement.querySelector("[data-indicators]");

        let indiceActual = 0;

        // CREAR INDICADORES
        tarjetas.forEach(function (_, indice) {

            const indicador = document.createElement("button");

            indicador.classList.add("indicador");

            indicador.setAttribute("aria-label", "Ir a la tarjeta " + (indice + 1));

            indicador.addEventListener("click", function () {
                indiceActual = indice;
                actualizarCarrusel();
            });

            contenedorIndicadores.appendChild(indicador);

        });

        const indicadores =
            contenedorIndicadores.querySelectorAll(".indicador");


        // ACTUALIZAR CARRUSEL
        function actualizarCarrusel() {

            const anchoTarjeta = tarjetas[0].getBoundingClientRect().width;

            const espacio = parseFloat(getComputedStyle(pista).gap) || 0;

            const desplazamiento = indiceActual * (anchoTarjeta + espacio);

            pista.style.transform = `translateX(-${desplazamiento}px)`;

            indicadores.forEach(function (indicador, indice) {

                indicador.classList.toggle(
                    "activo",
                    indice === indiceActual
                );

            });

            anterior.disabled = indiceActual === 0;
            siguiente.disabled = indiceActual === tarjetas.length - 1;

            anterior.style.opacity = anterior.disabled ? "0.4" : "1";
            siguiente.style.opacity = siguiente.disabled ? "0.4" : "1";

        }


        // BOTÓN ANTERIOR
        anterior.addEventListener("click", function () {

            if (indiceActual > 0) {
                indiceActual--;
                actualizarCarrusel();
            }

        });


        // BOTÓN SIGUIENTE
        siguiente.addEventListener("click", function () {

            if (indiceActual < tarjetas.length - 1) {
                indiceActual++;
                actualizarCarrusel();
            }

        });


        // ACTUALIZAR AL CAMBIAR EL TAMAÑO DE PANTALLA
        window.addEventListener("resize", actualizarCarrusel);

        actualizarCarrusel();

    });

});