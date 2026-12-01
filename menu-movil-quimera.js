document.addEventListener("DOMContentLoaded", async () => {
    const filaSuperior = document.querySelector(".FilaSuperior");
    const buscadorHeader = document.querySelector(".BuscadorHeader");
    const CORREO_ADMIN = "admin@quimera.com";
    const API_URL_MENU = "https://apilibreriaquimera.onrender.com";
    const CACHE_CATEGORIAS_MENU_KEY = "quimera_cache_categorias";

    const CATEGORIAS_BASE_MENU = [
        "Clásicos",
        "Romance",
        "Fantasía",
        "Ciencia Ficción",
        "Novelas",
        "Aventura",
        "Cocina",
        "Cuentos",
        "Manga"
    ];

    let sesionActiva = null;
    try {
        sesionActiva = JSON.parse(localStorage.getItem("usuarioQuimera") || "null");
    } catch {}

    const tieneSesion = Boolean(
        sesionActiva && (sesionActiva.correo || sesionActiva.id || sesionActiva.id_usuario)
    );
    const esAdminSesion = Boolean(
        tieneSesion && (sesionActiva.correo || "").toLowerCase() === CORREO_ADMIN.toLowerCase()
    );
    const destinoPerfil = !tieneSesion ? "usuario.html" : "perfil.html";
    const textoCuenta = !tieneSesion ? "Mi cuenta" : "Mi perfil";

    function sincronizarBotonesCuentaGlobales() {
        const candidatos = document.querySelectorAll(
            '#enlaceCuentaMovil, #btnCuentaHeader, #enlaceCuentaHeader, a[href="usuario.html"], a[href="perfil.html"]'
        );

        candidatos.forEach(el => {
            if (el.closest("#drawerMenuQuimera")) return;
            const textoActual = (el.textContent || "").toLowerCase();
            const esEnlaceCuenta =
                el.id === "btnCuentaHeader" ||
                el.id === "enlaceCuentaHeader" ||
                el.getAttribute("href") === "usuario.html" ||
                el.getAttribute("href") === "perfil.html" ||
                textoActual.includes("mi cuenta") ||
                textoActual.includes("mi perfil");

            if (!esEnlaceCuenta) return;

            el.setAttribute("href", destinoPerfil);

            const icono = el.querySelector("i");
            if (icono) {
                el.innerHTML = "";
                el.appendChild(icono);
                el.appendChild(document.createTextNode(`\u00A0 ${textoCuenta}`));
            } else {
                el.textContent = textoCuenta;
            }
        });
    }

    sincronizarBotonesCuentaGlobales();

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
                <li><a id="enlaceCuentaMovil" href="${destinoPerfil}"><i class="fa-solid fa-user"></i>&nbsp; ${textoCuenta}</a></li>
                ${esAdminSesion ? `<li><a id="enlaceAdminMovil" href="admin.html"><i class="fa-solid fa-sliders"></i>&nbsp; Panel de Administración</a></li>` : ""}
                <li><a href="carrito.html"><i class="fa-solid fa-cart-arrow-down"></i>&nbsp; Carrito (<span id="numeritoMovil">0</span>)</a></li>
                <li class="DrawerSeparadorQuimera"></li>
                <li><a href="index.html">Inicio</a></li>
                <li><a href="ofertas.html" style="color: #bc0202; font-weight: bold;">¡Ofertas!</a></li>
                <li>
                    <button type="button" id="btnAcordeonCatalogoMovil" class="DrawerBtnAcordeonQuimera" aria-expanded="false">
                        <span>Catalogo</span>
                        <span id="iconoAcordeonCatalogo">▸</span>
                    </button>
                    <ul id="sublistaCategoriasMovil" class="DrawerSublistaQuimera"></ul>
                </li>
                <li><a href="novedades.html">Novedades</a></li>
                <li><a href="contacto.html">Contacto</a></li>
            </ul>
        `;
        document.body.appendChild(drawer);
    } else {
        const enlaceCuentaExistente = drawer.querySelector('a[href="usuario.html"], a[href="perfil.html"], #enlaceCuentaMovil');
        if (enlaceCuentaExistente) {
            enlaceCuentaExistente.setAttribute("href", destinoPerfil);
            enlaceCuentaExistente.innerHTML = `<i class="fa-solid fa-user"></i>&nbsp; ${textoCuenta}`;
        }

        let enlaceAdminExistente = drawer.querySelector("#enlaceAdminMovil");
        if (esAdminSesion && !enlaceAdminExistente && enlaceCuentaExistente?.parentElement) {
            const liAdmin = document.createElement("li");
            liAdmin.innerHTML = `<a id="enlaceAdminMovil" href="admin.html"><i class="fa-solid fa-sliders"></i>&nbsp; Panel de Administración</a>`;
            enlaceCuentaExistente.parentElement.insertAdjacentElement("afterend", liAdmin);
        } else if (!esAdminSesion && enlaceAdminExistente?.parentElement) {
            enlaceAdminExistente.parentElement.remove();
        }
    }

    const sublista = document.getElementById("sublistaCategoriasMovil");

    function renderizarCategoriasDesplegable(listaCategorias) {
        if (!sublista) return;

        const limpias = [];
        const vistas = new Set();

        (Array.isArray(listaCategorias) ? listaCategorias : []).forEach(cat => {
            const nombre = String(cat || "").trim();
            if (!nombre) return;
            const clave = nombre
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase()
                .replace(/[^a-z0-9]/g, "");
            if (!clave || clave === "todos" || clave === "todoslosgeneros" || vistas.has(clave)) return;
            vistas.add(clave);
            limpias.push(nombre);
        });

        let html = `<li><a href="catalogo.html?categoria=todos">Todos los géneros</a></li>`;
        limpias.forEach(nombreCat => {
            const paramCat = encodeURIComponent(nombreCat);
            html += `<li><a href="catalogo.html?categoria=${paramCat}">${nombreCat}</a></li>`;
        });

        sublista.innerHTML = html;

        sublista.querySelectorAll("a").forEach(enlace => {
            enlace.addEventListener("click", (e) => {
                const url = new URL(enlace.href, window.location.href);
                const catParam = url.searchParams.get("categoria");
                const esPaginaCatalogo = window.location.pathname.toLowerCase().includes("catalogo.html");

                if (esPaginaCatalogo && catParam && typeof window.filtrarCatalogoPorCategoria === "function") {
                    e.preventDefault();
                    window.history.pushState({}, "", `catalogo.html?categoria=${encodeURIComponent(catParam)}`);
                    window.filtrarCatalogoPorCategoria(catParam);
                    cerrarMenu();
                }
            });
        });
    }

    let categoriasIniciales = CATEGORIAS_BASE_MENU;
    try {
        const rawCache = localStorage.getItem(CACHE_CATEGORIAS_MENU_KEY);
        if (rawCache) {
            const parsed = JSON.parse(rawCache);
            if (Array.isArray(parsed) && parsed.length > 0) {
                categoriasIniciales = parsed;
            }
        }
    } catch {}

    renderizarCategoriasDesplegable(categoriasIniciales);

    try {
        const resp = await fetch(`${API_URL_MENU}/api/admin/categorias`);
        if (resp.ok) {
            const data = await resp.json();
            if (Array.isArray(data)) {
                const desdeApi = data
                    .map(c => (typeof c === "string" ? c : c.nombre || c.Nombre || ""))
                    .map(n => n.trim())
                    .filter(Boolean);

                if (desdeApi.length > 0) {
                    try {
                        localStorage.setItem(CACHE_CATEGORIAS_MENU_KEY, JSON.stringify(desdeApi));
                    } catch {}
                    renderizarCategoriasDesplegable(desdeApi);
                }
            }
        }
    } catch (err) {
        console.warn("No se pudieron actualizar categorías del menú móvil:", err);
    }

    const btnCerrar = document.getElementById("btnCerrarMenuMovil");
    const btnAcordeon = document.getElementById("btnAcordeonCatalogoMovil");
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