// =========================================================
// 1. ANIMACIONES DE DESLIZAMIENTO (Compatible con PC y móvil)
// =========================================================
if (document.getElementById('Registrate')) {
    document.getElementById('Registrate').onclick = () => {
        document.getElementById('Registro').style.transform = "translateX(-50%)";
    };
}

if (document.getElementById('RegistroNuevo')) {
    document.getElementById('RegistroNuevo').onclick = () => {
        document.getElementById('Registro').style.transform = "translateX(0)";
    };
}

// =========================================================
// 2. ENVIAR REGISTRO NUEVO A LA BASE DE DATOS
// =========================================================
const btnCrearCuenta = document.getElementById('btnCrearCuenta');
if (btnCrearCuenta) {
    btnCrearCuenta.onclick = async (event) => {
        event.preventDefault();

        const datos = {
            Nombre: document.getElementById('regNombre').value.trim(),
            Apellido: document.getElementById('regApellido').value.trim(),
            Correo: document.getElementById('regCorreo').value.trim(),
            Contrasena: document.getElementById('regPassword').value,
            Telefono: document.getElementById('regTelefono').value.trim()
        };

        if (!datos.Nombre || !datos.Apellido || !datos.Correo || !datos.Contrasena) {
            alert("Por favor, llena los campos obligatorios.");
            return;
        }

        try {
            const respuesta = await fetch('https://apilibreriaquimera.onrender.com/api/registro', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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
                document.getElementById('Registro').style.transform = "translateX(0)";
            } else {
                alert(resultado.mensaje || "No se pudo completar el registro. Verifica tus datos.");
            }
        } catch (error) {
            console.error(error);
            alert("No se pudo conectar con el servidor. Intenta de nuevo en unos segundos.");
        }
    };
}

// =========================================================
// 3. VALIDAR CUENTA E INICIAR SESIÓN (GUARDANDO LA SESIÓN)
// =========================================================
const CORREO_ADMIN = "admin@quimera.com";
const btnIngresar = document.getElementById('btnIngresar');

if (btnIngresar) {
    btnIngresar.onclick = async (event) => {
        event.preventDefault();

        const datos = {
            Correo: document.getElementById('loginCorreo').value.trim(),
            Contrasena: document.getElementById('loginPassword').value
        };

        if (!datos.Correo || !datos.Contrasena) {
            alert("Por favor escribe tu correo y contraseña.");
            return;
        }

        try {
            const respuesta = await fetch('https://apilibreriaquimera.onrender.com/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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
                const idUsuario = resultado.id ?? resultado.id_usuario;
                const correoIngresado = datos.Correo;

                localStorage.setItem('usuarioQuimera', JSON.stringify({
                    id: idUsuario,
                    id_usuario: idUsuario,
                    nombre: resultado.nombre,
                    correo: correoIngresado
                }));

                if (correoIngresado.toLowerCase() === CORREO_ADMIN.toLowerCase()) {
                    alert("¡Bienvenido al Modo Administrador!");
                    window.location.href = "admin.html";
                } else {
                    alert("¡Bienvenido a Librería Quimera!");
                    window.location.href = "index.html";
                }
            } else if (respuesta.status === 401 || respuesta.status === 400 || respuesta.status === 404) {
                alert(resultado.mensaje || "Correo o contraseña incorrectos.");
            } else {
                alert(resultado.mensaje || "Ocurrió un error al iniciar sesión.");
            }
        } catch (error) {
            console.error(error);
            alert("No se pudo conectar con el servidor. Intenta de nuevo en unos segundos.");
        }
    };
}