document.addEventListener("DOMContentLoaded", () => {
    const CORREO_ADMIN = "admin@quimera.com";

    function irAPerfilORol(correo) {
        if ((correo || "").toLowerCase() === CORREO_ADMIN.toLowerCase()) {
            window.location.href = "admin.html";
        } else {
            window.location.href = "perfil.html";
        }
    }

    // =========================================================
    // 1. ANIMACIONES DE DESLIZAMIENTO (Compatible con PC y móvil)
    // =========================================================
    const btnIrRegistro = document.getElementById("Registrate");
    const btnIrLogin = document.getElementById("RegistroNuevo");
    const contenedorRegistro = document.getElementById("Registro");

    if (btnIrRegistro && contenedorRegistro) {
        btnIrRegistro.addEventListener("click", (e) => {
            e.preventDefault();
            contenedorRegistro.style.transform = "translateX(-50%)";
        });
    }

    if (btnIrLogin && contenedorRegistro) {
        btnIrLogin.addEventListener("click", (e) => {
            e.preventDefault();
            contenedorRegistro.style.transform = "translateX(0)";
        });
    }

    // =========================================================
    // 2. ENVIAR REGISTRO NUEVO A LA BASE DE DATOS
    // =========================================================
    const btnCrearCuenta = document.getElementById("btnCrearCuenta");
    if (btnCrearCuenta) {
        btnCrearCuenta.addEventListener("click", async (event) => {
            event.preventDefault();

            const datos = {
                Nombre: document.getElementById("regNombre")?.value.trim() || "",
                Apellido: document.getElementById("regApellido")?.value.trim() || "",
                Correo: document.getElementById("regCorreo")?.value.trim() || "",
                Contrasena: document.getElementById("regPassword")?.value || "",
                Telefono: document.getElementById("regTelefono")?.value.trim() || ""
            };

            if (!datos.Nombre || !datos.Apellido || !datos.Correo || !datos.Contrasena) {
                alert("Por favor, llena los campos obligatorios.");
                return;
            }

            btnCrearCuenta.disabled = true;
            const textoOriginal = btnCrearCuenta.textContent;
            btnCrearCuenta.textContent = "Creando...";

            try {
                const respuesta = await fetch("https://apilibreriaquimera.onrender.com/api/registro", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(datos)
                });

                const texto = await respuesta.text();
                let resultado = {};
                try {
                    resultado = texto ? JSON.parse(texto) : {};
                } catch {
                    resultado = { mensaje: texto };
                }

                if (respuesta.ok) {
                    alert(resultado.mensaje || "¡Cuenta creada con éxito!");
                    if (contenedorRegistro) {
                        contenedorRegistro.style.transform = "translateX(0)";
                    }
                } else {
                    alert(resultado.mensaje || "No se pudo completar el registro. Verifica tus datos.");
                }
            } catch (error) {
                console.error(error);
                alert("No se pudo conectar con el servidor. Intenta de nuevo en unos segundos.");
            } finally {
                btnCrearCuenta.disabled = false;
                btnCrearCuenta.textContent = textoOriginal;
            }
        });
    }

    // =========================================================
    // 3. VALIDAR CUENTA E INICIAR SESIÓN -> IR A PERFIL.HTML
    // =========================================================
    const btnIngresar = document.getElementById("btnIngresar");
    if (btnIngresar) {
        btnIngresar.addEventListener("click", async (event) => {
            event.preventDefault();
            if (btnIngresar.disabled) return;

            const correoInput = document.getElementById("loginCorreo")?.value.trim() || "";
            const passwordInput = document.getElementById("loginPassword")?.value || "";

            if (!correoInput || !passwordInput) {
                alert("Por favor escribe tu correo y contraseña.");
                return;
            }

            btnIngresar.disabled = true;
            const textoOriginal = btnIngresar.textContent;
            btnIngresar.textContent = "Ingresando...";

            try {
                const respuesta = await fetch("https://apilibreriaquimera.onrender.com/api/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        Correo: correoInput,
                        Contrasena: passwordInput
                    })
                });

                const texto = await respuesta.text();
                let resultado = {};
                try {
                    resultado = texto ? JSON.parse(texto) : {};
                } catch {
                    resultado = { mensaje: texto };
                }

                if (respuesta.ok) {
                    const idUsuario = resultado.id ?? resultado.id_usuario ?? null;
                    const correoFinal = resultado.correo || correoInput;

                    localStorage.setItem("usuarioQuimera", JSON.stringify({
                        id: idUsuario,
                        id_usuario: idUsuario,
                        nombre: resultado.nombre || "",
                        correo: correoFinal
                    }));

                    irAPerfilORol(correoFinal);
                } else {
                    alert(resultado.mensaje || "Correo o contraseña incorrectos.");
                    btnIngresar.disabled = false;
                    btnIngresar.textContent = textoOriginal;
                }
            } catch (error) {
                console.error(error);
                alert("No se pudo conectar con el servidor. Intenta de nuevo en unos segundos.");
                btnIngresar.disabled = false;
                btnIngresar.textContent = textoOriginal;
            }
        });
    }
});
