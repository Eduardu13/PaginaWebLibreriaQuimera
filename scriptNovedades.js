// Movimiento en carrusel de lanzamientos de la semana
var lanzamientoActual = 0;

function cambiarLanzamiento(direccion) {
    var tarjetas = document.querySelectorAll('.tarjeta-destacada-horizontal');
    if (tarjetas.length === 0) return;

    tarjetas[lanzamientoActual].classList.remove('activa');
    lanzamientoActual += direccion;

    if (lanzamientoActual >= tarjetas.length) {
        lanzamientoActual = 0;
    }
    if (lanzamientoActual < 0) {
        lanzamientoActual = tarjetas.length - 1;
    }

    tarjetas[lanzamientoActual].classList.add('activa');
}

function mostrarMasTendencias() {
    var elementosOcultos = document.querySelectorAll('.elemento-oculto');
    var boton = document.getElementById('boton-tendencias');

    for (var k = 0; k < elementosOcultos.length; k++) {
        elementosOcultos[k].classList.remove('elemento-oculto');
    }
    if (boton) {
        boton.style.display = 'none';
    }
}