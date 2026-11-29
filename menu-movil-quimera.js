document.addEventListener("DOMContentLoaded", () => {
    const filaSuperior = document.querySelector(".FilaSuperior");
    const buscadorHeader = document.querySelector(".BuscadorHeader");
    const CORREO_ADMIN = "admin@quimera.com";

    let sesionActiva = null;
    try {
        sesionActiva = JSON.parse(localStorage.getItem("usuarioQuimera") || "null");
    } catch {}

    const tieneSesion = Boolean(
        sesionActiva && (sesionActiva.correo || sesionActiva.id || sesionActiva.id_usuario)
    );
    const destinoCuenta = !tieneSesion
        ? "usuario.html"
        : ((sesionActiva.correo || "").toLowerCase() === CORREO_ADMIN.toLowerCase()
            ? "admin.html"
            : "perfil.html");

    // 1. Crear botón hamburguesa a la izquierda del buscador si no existe
    let btnAbrir = document.getElementById("btnMenuMovil");
    if (!btnAbrir && filaSuperior) {
        btnAbrir = document.createElement("button");
        btnAbrir.type = "button";
        btnAbrir.id = "btnMenuMovil";
        btnAbrir.className = "BtnHamburguesaQuimera";
        btnAbrir.setAttribute("aria-label", "Abrir menú");
        btnAbrir.textContent = "☰";

        if (buscadorHeader) {
            filaSuperior.insertBefore(btnAbrir, buscadorHeader);
        } else {
            filaSuperior.prepend(btnAbrir);
        }
    }

    // 2. Crear overlay y drawer si la página secundaria aún no los tiene en el HTML
    let overlay = document.getElementById("overlayMenuQuimera");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "overlayMenuQuimera";
        overlay.className = "OverlayMenuQuimera";
        document.body.appendChild(overlay);
    }

    let drawer = document.getElementById("drawerMenuQuimera");
    if (!drawer) {
        drawer = document.createElement("aside");
        drawer.id = "drawerMenuQuimera";
        drawer.className = "DrawerMenuQuimera";
        drawer.setAttribute("aria-label", "Menú de navegación");
        drawer.innerHTML = `
            <div class="DrawerCabeceraQuimera">
                <span>Librería Quimera</span>
                <button type="button" id="btnCerrarMenuMovil" class="BtnCerrarDrawerQuimera" aria-label="Cerrar menú">✕</button>
            </div>
            <ul class="DrawerListaQuimera">
                <li><a id="enlaceCuentaMovil" href="${destinoCuenta}"><i class="fa-solid fa-user"></i>&nbsp; ${tieneSesion ? "Mi perfil" : "Mi cuenta"}</a></li>
                <li><a href="carrito.html"><i class="fa-solid fa-cart-arrow-down"></i>&nbsp; Carrito (<span id="numeritoMovil">0</span>)</a></li>
                <li class="DrawerSeparadorQuimera"></li>
                <li><a href="index.html">Inicio</a></li>
                <li><a href="ofertas.html" style="color: #bc0202; font-weight: bold;">¡Ofertas!</a></li>
                <li>
                    <button type="button" id="btnAcordeonCatalogoMovil" class="DrawerBtnAcordeonQuimera" aria-expanded="false">
                        <span>Catalogo</span>
                        <span id="iconoAcordeonCatalogo">▸</span>
                    </button>
                    <ul id="sublistaCategoriasMovil" class="DrawerSublistaQuimera">
                        <li><a href="catalogo.html?categoria=todos">Todos los géneros</a></li>
                        <li><a href="catalogo.html?categoria=Clasicos">Clásicos</a></li>
                        <li><a href="catalogo.html?categoria=Romance">Romance</a></li>
                        <li><a href="catalogo.html?categoria=Fantasia">Fantasía</a></li>
                        <li><a href="catalogo.html?categoria=Ciencia Ficcion">Ciencia Ficción</a></li>
                        <li><a href="catalogo.html?categoria=Novelas">Novelas</a></li>
                        <li><a href="catalogo.html?categoria=Aventura">Aventura</a></li>
                        <li><a href="catalogo.html?categoria=Cocina">Cocina</a></li>
                        <li><a href="catalogo.html?categoria=Cuentos">Cuentos</a></li>
                        <li><a href="catalogo.html?categoria=Manga">Manga</a></li>
                        <li><a href="catalogo.html?categoria=Bibliografia">Bibliografía</a></li>
                    </ul>
                </li>
                <li><a href="novedades.html">Novedades</a></li>
                <li><a href="contacto.html">Contacto</a></li>
            </ul>
        `;
        document.body.appendChild(drawer);
    } else {
        const enlaceCuentaExistente = drawer.querySelector('a[href="usuario.html"], #enlaceCuentaMovil');
        if (enlaceCuentaExistente) {
            enlaceCuentaExistente.setAttribute("href", destinoCuenta);
            if (tieneSesion) {
                enlaceCuentaExistente.innerHTML = `<i class="fa-solid fa-user"></i>&nbsp; Mi perfil`;
            }
        }
    }

    const btnCerrar = document.getElementById("btnCerrarMenuMovil");
    const btnAcordeon = document.getElementById("btnAcordeonCatalogoMovil");
    const sublista = document.getElementById("sublistaCategoriasMovil");
    const iconoAcordeon = document.getElementById("iconoAcordeonCatalogo");

    function abrirMenu() {
        if (!drawer || !overlay) return;
        drawer.classList.add("abierto");
        overlay.classList.add("abierto");
        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
    }

    function cerrarMenu() {
        if (!drawer || !overlay) return;
        drawer.classList.remove("abierto");
        overlay.classList.remove("abierto");
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
    }

    if (btnAbrir) btnAbrir.addEventListener("click", abrirMenu);
    if (btnCerrar) btnCerrar.addEventListener("click", cerrarMenu);
    if (overlay) overlay.addEventListener("click", cerrarMenu);

    if (btnAcordeon && sublista) {
        btnAcordeon.addEventListener("click", () => {
            const abierto = sublista.classList.toggle("desplegado");
            btnAcordeon.setAttribute("aria-expanded", String(abierto));
            if (iconoAcordeon) {
                iconoAcordeon.textContent = abierto ? "▾" : "▸";
            }
        });
    }

    const numHeader = document.getElementById("numerito");
    const numMovil = document.getElementById("numeritoMovil");
    if (numHeader && numMovil) {
        const sincronizarNumerito = () => {
            numMovil.textContent = numHeader.textContent.trim();
        };
        sincronizarNumerito();
        new MutationObserver(sincronizarNumerito).observe(numHeader, {
            childList: true,
            characterData: true,
            subtree: true
        });
    }
});