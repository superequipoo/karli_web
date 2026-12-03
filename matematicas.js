document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector("[data-track]");
    const prev = carousel.querySelector("[data-prev]");
    const next = carousel.querySelector("[data-next]");
    const indicators = carousel.parentElement.querySelector("[data-indicators]");
    const cards = Array.from(track.children);

    let page = 0;
    let perPage = 3;
    let pages = 1;

    function crearIndicadores() {
        indicators.replaceChildren();

        for (let i = 0; i < pages; i++) {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "indicador";
            dot.setAttribute("aria-label", `Ir a la página ${i + 1}`);

            dot.addEventListener("click", () => {
                page = i;
                actualizar();
            });

            indicators.append(dot);
        }
    }

    function actualizar() {
        const gap = parseFloat(getComputedStyle(track).gap) || 0;
        const anchoTarjeta = cards[0].getBoundingClientRect().width;
        const paso = anchoTarjeta + gap;

        track.style.transform = `translateX(${-page * perPage * paso}px)`;

        Array.from(indicators.children).forEach((dot, index) => {
            dot.classList.toggle("activo", index === page);
            dot.setAttribute("aria-current", index === page ? "true" : "false");
        });

        prev.disabled = page === 0;
        next.disabled = page >= pages - 1;
    }

    function medirCarrusel() {
        const ventana = carousel.querySelector(".ventana-carrusel");
        const anchoVentana = ventana.clientWidth;
        const anchoTarjeta = cards[0].getBoundingClientRect().width;
        const gap = parseFloat(getComputedStyle(track).gap) || 0;

        perPage = Math.max(
            1,
            Math.floor((anchoVentana + gap) / (anchoTarjeta + gap))
        );

        pages = Math.max(1, Math.ceil(cards.length / perPage));
        page = Math.min(page, pages - 1);

        crearIndicadores();
        actualizar();
    }

    prev.addEventListener("click", () => {
        if (page > 0) {
            page--;
            actualizar();
        }
    });

    next.addEventListener("click", () => {
        if (page < pages - 1) {
            page++;
            actualizar();
        }
    });

    new ResizeObserver(medirCarrusel).observe(
        carousel.querySelector(".ventana-carrusel")
    );

    medirCarrusel();
});