/* =================================
   MARTINO BURGERS - DEMOSTRACIÓN WEB
   Proyecto de demostración comercial.
   No es el sitio oficial de la marca.
================================= */


// =================================
// DATOS DE CONTACTO (fuente: capturas de WhatsApp e Instagram)
// =================================

const MARTINO = {
    whatsapp: "573118522737",
    // Mensaje observado en el chat de WhatsApp de la marca.
    defaultMessage: "Hola estoy interesad@ en pedir un domicilio."
};

function whatsappUrl(message) {
    return "https://wa.me/" + MARTINO.whatsapp +
        "?text=" + encodeURIComponent(message);
}


// =================================
// PRODUCTOS VERIFICADOS
// =================================
// Agrega aquí solo productos con fuente verificable.
// Usa null en cualquier dato que no se haya podido confirmar.
//
// Ejemplo de formato:
// {
//     id: "nombre-del-producto",
//     category: "Hamburguesas",
//     name: "Nombre exacto",
//     description: "Descripción exacta de la fuente" | null,
//     price: 25000 | null,                // en COP
//     image: "assets/img/productos/archivo.jpg" | null,
//     source: "Rappi, consultado el 14/12/2026"
// }

const products = [];


// Espacios de ejemplo que se muestran mientras no haya productos verificados.
const placeholderProducts = [1, 2, 3, 4, 5, 6].map(function (n) {
    return {
        id: "pendiente-" + n,
        category: "Por confirmar",
        name: "Producto pendiente " + n,
        description: null,
        price: null,
        image: null,
        source: null,
        isPlaceholder: true
    };
});

const menuItems = products.length > 0 ? products : placeholderProducts;


// =================================
// UTILIDADES
// =================================

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = text;
    return element;
}

function formatPrice(price) {
    if (typeof price !== "number") return "Precio por confirmar";
    return "$" + price.toLocaleString("es-CO") + " COP";
}

function createImage(item, extraClass) {

    if (item.image) {
        const img = createElement("img", "product-image " + (extraClass || ""));
        img.src = item.image;
        img.alt = item.name;
        img.loading = "lazy";
        return img;
    }

    const box = createElement("div", "placeholder product-image " + (extraClass || ""));
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", "Imagen pendiente");
    box.innerHTML = '<svg class="icon icon-large"><use href="#i-image"/></svg>';
    box.appendChild(createElement("strong", null, "Imagen pendiente"));
    return box;
}


// =================================
// ENLACES DE WHATSAPP
// =================================

document.querySelectorAll(".js-whatsapp").forEach(function (link) {
    link.href = whatsappUrl(MARTINO.defaultMessage);
});


// =================================
// MENÚ MÓVIL
// =================================

const navToggle = document.querySelector(".nav-toggle");
const mainNav = document.querySelector("#main-nav");

if (navToggle && mainNav) {

    navToggle.addEventListener("click", function () {
        const open = navToggle.getAttribute("aria-expanded") === "true";
        navToggle.setAttribute("aria-expanded", String(!open));
        mainNav.classList.toggle("is-open", !open);
    });

    mainNav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            navToggle.setAttribute("aria-expanded", "false");
            mainNav.classList.remove("is-open");
        });
    });

}


// =================================
// CARTA: TARJETAS, FILTROS Y BUSCADOR
// =================================

const grid = document.querySelector("#menu-grid");

if (grid) {

    const searchInput = document.querySelector("#menu-search");
    const filtersBox = document.querySelector("#menu-filters");
    const noResults = document.querySelector("#no-results");

    let activeCategory = "Todos";

    // Tarjetas

    menuItems.forEach(function (item) {

        const card = createElement("article", "menu-card");
        card.dataset.category = item.category;
        if (item.isPlaceholder) card.classList.add("is-placeholder");

        card.appendChild(createImage(item));

        const body = createElement("div", "menu-card-body");

        if (item.isPlaceholder) {
            body.appendChild(createElement("span", "pending-tag", "Ejemplo"));
        }

        body.appendChild(createElement("h3", null, item.name));
        body.appendChild(createElement("p", "menu-card-text",
            item.description || "Descripción pendiente"));
        body.appendChild(createElement("span", "menu-card-price", formatPrice(item.price)));

        const button = createElement("button", "button button-small", "Ver detalles");
        button.type = "button";
        button.addEventListener("click", function () {
            openProduct(item);
        });
        body.appendChild(button);

        card.appendChild(body);
        grid.appendChild(card);

    });

    const cards = grid.querySelectorAll(".menu-card");

    // Filtros por categoría (solo si hay más de una)

    const categories = ["Todos"].concat(
        Array.from(new Set(menuItems.map(function (item) {
            return item.category;
        })))
    );

    if (categories.length > 2) {

        categories.forEach(function (category) {

            const chip = createElement("button", "filter-chip", category);
            chip.type = "button";
            chip.setAttribute("aria-pressed", String(category === activeCategory));

            chip.addEventListener("click", function () {
                activeCategory = category;
                filtersBox.querySelectorAll(".filter-chip").forEach(function (other) {
                    other.setAttribute("aria-pressed", String(other === chip));
                });
                applyFilters();
            });

            filtersBox.appendChild(chip);

        });

    } else {
        filtersBox.hidden = true;
    }

    // Buscador

    function applyFilters() {

        const query = searchInput.value.toLowerCase().trim();
        let visible = 0;

        cards.forEach(function (card) {

            const matchesText = card.textContent.toLowerCase().includes(query);
            const matchesCategory = activeCategory === "Todos" ||
                card.dataset.category === activeCategory;
            const show = matchesText && matchesCategory;

            card.hidden = !show;
            if (show) visible++;

        });

        noResults.hidden = visible !== 0;
    }

    searchInput.addEventListener("input", applyFilters);

}


// =================================
// VENTANA DE DETALLES
// =================================

const dialog = document.querySelector("#product-dialog");
const details = document.querySelector("#product-details");

function openProduct(item) {

    if (!dialog || !details) return;

    details.replaceChildren();

    const content = createElement("div", "product-detail");

    content.appendChild(createImage(item, "product-image-large"));

    if (item.isPlaceholder) {
        content.appendChild(createElement("span", "pending-tag", "Espacio de ejemplo"));
    }

    const title = createElement("h2", null, item.name);
    title.id = "dialog-title";
    content.appendChild(title);

    content.appendChild(createElement("p", "product-description",
        item.description || "Descripción pendiente de verificación."));

    content.appendChild(createElement("div", "product-price", formatPrice(item.price)));

    content.appendChild(createElement("p", "product-source",
        "Fuente: " + (item.source || "pendiente")));

    const order = createElement("a", "button", "Pedir por WhatsApp");
    order.target = "_blank";
    order.rel = "noopener";
    order.href = item.isPlaceholder
        ? whatsappUrl(MARTINO.defaultMessage)
        : whatsappUrl(MARTINO.defaultMessage + " Producto: " + item.name);
    content.appendChild(order);

    details.appendChild(content);
    dialog.showModal();
}

const closeButton = document.querySelector("#dialog-close");

if (closeButton && dialog) {

    closeButton.addEventListener("click", function () {
        dialog.close();
    });

    // Cerrar al hacer clic fuera de la ventana
    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
    });

}
