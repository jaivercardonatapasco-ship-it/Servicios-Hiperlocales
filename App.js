let listaTecnicos = [];
let categoriaActual = "Todos";

const gridTecnicos = document.getElementById("grid-tecnicos");
const buscador = document.getElementById("buscador");
const botonesFiltro = document.querySelectorAll(".chip");

// 1. Cargar datos desde tecnicos.json (Arquitectura desacoplada)
async function cargarTecnicos() {
  try {
    const respuesta = await fetch("tecnicos.json");
    const datos = await respuesta.json();
    // Solo mostrar técnicos con estado verificado: true
    listaTecnicos = datos.filter((t) => t.verificado === true);
    renderizarTarjetas();
  } catch (error) {
    gridTecnicos.innerHTML = `<p>Error al cargar el directorio. Verifica que tecnicos.json esté en la raíz.</p>`;
    console.error(error);
  }
}

// 2. Generar enlace seguro a WhatsApp (wa.me)
function crearEnlaceWhatsApp(tecnico) {
  const texto = `Hola ${tecnico.nombre}, encontré tu perfil verificado en TécnicosYa Pereira y necesito ayuda con un servicio de ${tecnico.especialidad}.`;
  return `https://wa.me/${tecnico.telefono}?text=${encodeURIComponent(texto)}`;
}

// 3. Renderizar tarjetas filtradas
function renderizarTarjetas() {
  const textoBusqueda = buscador.value.toLowerCase().trim();

  const filtrados = listaTecnicos.filter((tecnico) => {
    const coincideCategoria =
      categoriaActual === "Todos" || tecnico.especialidad === categoriaActual;
    const coincideTexto =
      tecnico.nombre.toLowerCase().includes(textoBusqueda) ||
      tecnico.barrio.toLowerCase().includes(textoBusqueda) ||
      tecnico.descripcion.toLowerCase().includes(textoBusqueda) ||
      tecnico.especialidad.toLowerCase().includes(textoBusqueda);

    return coincideCategoria && coincideTexto;
  });

  if (filtrados.length === 0) {
    gridTecnicos.innerHTML = `<p style="color:#94a3b8;">No se encontraron técnicos con ese filtro en Pereira.</p>`;
    return;
  }

  gridTecnicos.innerHTML = filtrados
    .map(
      (t) => `
      <article class="card">
        <div>
          <div class="card-top">
            <img src="${t.foto}" alt="${t.nombre}" class="avatar" />
            <div>
              <div class="nombre-row">
                <h3>${t.nombre}</h3>
                <span class="verificado">✔ Verificado</span>
              </div>
              <div class="meta">${t.especialidad} • ⭐ ${t.calificacion}</div>
              <div class="barrio">📍 ${t.barrio}</div>
            </div>
          </div>
          <p class="descripcion" style="margin-top:12px;">${t.descripcion}</p>
        </div>
        <a href="${crearEnlaceWhatsApp(t)}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp">
          💬 Contactar por WhatsApp
        </a>
      </article>
    `
    )
    .join("");
}

// Eventos de filtros y búsqueda
botonesFiltro.forEach((btn) => {
  btn.addEventListener("click", () => {
    botonesFiltro.forEach((b) => b.classList.remove("activo"));
    btn.classList.add("activo");
    categoriaActual = btn.dataset.categoria;
    renderizarTarjetas();
  });
});

buscador.addEventListener("input", renderizarTarjetas);

// Lógica del Modal de Postulación y Validación
const modal = document.getElementById("modal-registro");
const formTecnico = document.getElementById("form-tecnico");
const mensajeForm = document.getElementById("mensaje-form");

document.getElementById("btn-abrir-modal").addEventListener("click", () => {
  modal.classList.remove("oculto");
});

document.getElementById("btn-cerrar-modal").addEventListener("click", () => {
  modal.classList.add("oculto");
  mensajeForm.textContent = "";
});

formTecnico.addEventListener("submit", (e) => {
  e.preventDefault();

  const nombre = document.getElementById("reg-nombre").value.trim();
  const especialidad = document.getElementById("reg-especialidad").value;
  const barrio = document.getElementById("reg-barrio").value.trim();
  const telefono = document.getElementById("reg-telefono").value.trim();
  const descripcion = document.getElementById("reg-descripcion").value.trim();

  // Validación: 10 dígitos en Colombia iniciando en 3
  const regexCelularCO = /^3\d{9}$/;
  if (!regexCelularCO.test(telefono)) {
    mensajeForm.style.color = "#f87171";
    mensajeForm.textContent = "Ingresa un número de celular válido en Colombia (10 dígitos, ej: 3101234567).";
    return;
  }

  // Envía la postulación directamente a tu WhatsApp de Administrador para revisión
  const numeroAdmin = "573000000000"; // <-- REEMPLAZA AQUÍ CON TU NÚMERO DE WHATSAPP
  const mensajeAdmin = `Nueva postulación TécnicosYa Pereira:\n- Nombre: ${nombre}\n- Especialidad: ${especialidad}\n- Zona: ${barrio}\n- Celular: +57${telefono}\n- Servicios: ${descripcion}`;

  mensajeForm.style.color = "#4ade80";
  mensajeForm.textContent = "¡Datos validados! Redirigiendo a WhatsApp para aprobación...";

  setTimeout(() => {
    window.open(`https://wa.me/${numeroAdmin}?text=${encodeURIComponent(mensajeAdmin)}`, "_blank");
    formTecnico.reset();
    modal.classList.add("oculto");
    mensajeForm.textContent = "";
  }, 800);
});

// Inicializar
cargarTecnicos();
