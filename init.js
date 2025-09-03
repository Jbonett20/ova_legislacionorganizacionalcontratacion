let diapositiva = 1;
let totalDiapositivas = 8;
let totalDiapositivasModulo1 = 8;
const modInfo = [{ inicio: 1, fin: totalDiapositivasModulo1 }];
const modulos = document.querySelectorAll(".modulo");
const progressBars = {
  modulo1: document.querySelector("#progress-bar-modulo-1"),
};
const contenedorPrincipal = document.getElementById("contenido");
const finalizado = document.getElementById("finalizado");
const btnIzquierda = document.getElementById("btnIzquierda");
const btnDerecha = document.getElementById("btnDerecha");
const progressBar = document.getElementById("progress-bar");
const progressBarModulo1 = document.getElementById("progress-bar-modulo-1");
const recursos = document.getElementById("recursos");
const modalRecursos = document.getElementById("modalRecursos");
const modalVideoProfesor = document.getElementById("modalVideoProfesor");
const modalVideoProfesorCerrar = document.getElementById(
  "modalVideoProfesorCerrar"
);
const modalFinalizar = document.getElementById("modalFinalizar");
const audioIntro = document.getElementById("audiointro");
const playButton = document.getElementById("playAudio");
const textAudio = document.getElementById("textAudio");

document.addEventListener("DOMContentLoaded", function (e) {
  e.preventDefault();
  intro();
  mostrarTab(`tab-${diapositiva}.html`);
  calcularProgreso();
});

if (playButton) {
  playButton.addEventListener("click", (e) => {
    e.preventDefault();
    if (audioIntro.paused) {
      audioIntro
        .play()
        .then(() => {
          playButton.innerHTML = '<i class="fa fa-stop"></i>';
          textAudio.innerHTML = "Detener audio";
        })
        .catch((error) => {
          console.error("Error al reproducir el audio:", error);
        });
    } else {
      audioIntro.pause();
      audioIntro.currentTime = 0;
      playButton.innerHTML = '<i class="fa fa-play"></i>';
      textAudio.innerHTML = "Reproducir audio";
    }
  });

  audioIntro.addEventListener("ended", (e) => {
    e.preventDefault();
    playButton.innerHTML = '<i class="fa fa-play"></i>';
    textAudio.innerHTML = "Reproducir audio";
  });
}

btnIzquierda.addEventListener("click", function (e) {
  e.preventDefault();
  if (diapositiva === 1) {
    return;
  }
  if (diapositiva >= 1) {
    diapositiva--;
  }
  mostrarTab(`tab-${diapositiva}.html`);
  calcularProgreso();
});

btnDerecha.addEventListener("click", function (e) {
  e.preventDefault();
  if (diapositiva > 32) {
    return;
  }
  if (diapositiva <= 31) {
    diapositiva++;
  }
  mostrarTab(`tab-${diapositiva}.html`);
  calcularProgreso();
});

recursos.addEventListener("click", function (e) {
  e.preventDefault();
  new bootstrap.Modal(modalRecursos).show();
});

modalVideoProfesorCerrar.addEventListener("click", function (e) {
  e.preventDefault();
  new bootstrap.Modal(modalVideoProfesor).hide();
  videoPresentacionDocente.pause();
  videoPresentacionDocente.currentTime = 0;
});

function intro() {
  introJs()
    .setOptions({
      nextLabel: "Siguiente",
      prevLabel: "Anterior",
      doneLabel: "Listo",
      dontShowAgain: true,
      dontShowAgainLabel: "No mostrar esto nuevamente",
      dontShowAgainCookie: "Cookie_ESING_Intro_Resistencia_Materiales",
      exitOnOverlayClick: false,
      exitOnEsc: false,
      disableInteraction: true,
    })
    .onafterchange(() => {
      const dontShowAgainContainer = document.querySelector(
        ".introjs-dontShowAgain"
      );

      if (dontShowAgainContainer) {
        let icon =
          dontShowAgainContainer.parentElement.querySelector(".introjs-icono");
        if (!icon) {
          icon = document.createElement("img");
          icon.src = "assets/recursos/PersonajeFemenino.png";
          icon.alt = "Personaje";
          icon.className = "introjs-icono";
          dontShowAgainContainer.parentElement.insertBefore(
            icon,
            dontShowAgainContainer
          );
        }
      }
    })
    .onexit(() => {
      console.log("El recorrido de Intro.js ha sido cerrado");
      new bootstrap.Modal(modalVideoProfesor, {
        backdrop: "static",
        keyboard: false,
      }).show();
      const videoPresentacionDocente = document.getElementById(
        "videoPresentacionDocente"
      );
      videoPresentacionDocente.play();
    })
    .start();
}

async function mostrarTab(elemento) {
  // console.log("elemento ", elemento);
  try {
    const response = await fetch(`./tabs/${elemento}`);
    if (!response.ok) {
      throw new Error("No se pudo cargar el contenido");
    }
    contenedorPrincipal.innerHTML = await response.text();
  } catch (error) {
    console.log("error", error);
  }
}

function calcularProgreso() {
  let porcentaje = (diapositiva / totalDiapositivas) * 100;
  let valor = Math.round(porcentaje);
  progressBar.style.width = `${valor}%`;
  progressBar.innerText = `${valor}%`;
  modulos.forEach((modulo, index) => {
    const { inicio, fin } = modInfo[index];
    if (diapositiva >= inicio && diapositiva <= fin) {
      modulo.classList.add("modulo-activo");
    }

    const totalDiapositivasModulo = fin - inicio + 1;
    const progresoModulo =
      diapositiva >= inicio
        ? Math.min(
            ((diapositiva - inicio + 1) / totalDiapositivasModulo) * 100,
            100
          )
        : 0;

    if (progresoModulo === 0) {
      modulo.classList.remove("modulo-activo");
    }

    const progressBar = progressBars[`modulo${index + 1}`];
    if (progressBar) {
      progressBar.style.width = `${progresoModulo}%`;
      progressBar.innerText = `${Math.round(progresoModulo)}%`;
    }
  });
  if (valor === 100) {
    setTimeout(() => {
      new bootstrap.Modal(modalFinalizar).show();
    }, 5000);
    finalizado.value = "SI";
    completaCourse();
  }
}

