let inventarioAdmin = [];
let imagenComprimidaBase64 = "";

function mostrarToast(mensaje) {
  const toastEl = document.getElementById("adminToast");
  const msgEl = document.getElementById("adminToastMsg");
  if (!toastEl || !msgEl) return;
  msgEl.textContent = mensaje;
  const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2800 });
  toast.show();
}

// Comprime cualquier foto subida desde el celular o PC a JPG limpio (máx 650px) para guardar rápido en Firestore sin gastar Storage
function comprimirImagenArchivo(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_SIDE = 650;
        let width = img.width;
        let height = img.height;

        if (width > height && width > MAX_SIDE) {
          height = Math.round((height * MAX_SIDE) / width);
          width = MAX_SIDE;
        } else if (height > MAX_SIDE) {
          width = Math.round((width * MAX_SIDE) / height);
          height = MAX_SIDE;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function actualizarEstadisticas() {
  const total = inventarioAdmin.length;
  const disponibles = inventarioAdmin.filter((p) => (p.estado || "disponible") === "disponible").length;
  const agotados = inventarioAdmin.filter((p) => p.estado === "agotado").length;

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statDisponibles").textContent = disponibles;
  document.getElementById("statAgotados").textContent = agotados;
}

function claseSelectEstado(estado) {
  if (estado === "agotado") return "estado-agotado";
  if (estado === "oculto") return "estado-oculto";
  return "estado-disponible";
}

function renderizarTablaAdmin() {
  const tbody = document.getElementById("tablaAdminBody");
  if (!tbody) return;

  const texto = (document.getElementById("adminBuscador").value || "").toLowerCase().trim();
  const filtroGen = document.getElementById("adminFiltroGenero").value;
  const filtroEst = document.getElementById("adminFiltroEstado").value;

  const filtrados = inventarioAdmin.filter((p) => {
    const coincideTexto =
      (p.nombre || "").toLowerCase().includes(texto) ||
      (p.inspiracion || "").toLowerCase().includes(texto);
    const coincideGen = filtroGen === "todos" || (p.genero || "").toLowerCase() === filtroGen;
    const est = p.estado || "disponible";
    const coincideEst = filtroEst === "todos" || est === filtroEst;
    return coincideTexto && coincideGen && coincideEst;
  });

  if (filtrados.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4" style="color: var(--aeris-muted);">No hay perfumes que coincidan con ese filtro.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtrados
    .map((p) => {
      const carpeta = (p.genero || "").toLowerCase() === "mujer" ? "MUJER JPG" : "HOMBRE JPG";
      const imgSrc = obtenerRutaImagen(p, carpeta);
      const estadoActual = p.estado || "disponible";

      return `
        <tr>
          <td>
            <img src="${imgSrc}" alt="${p.nombre}" class="thumb-admin" onerror="this.src='./img/logo.png'">
          </td>
          <td>
            <div class="fw-semibold" style="color: var(--aeris-text);">${p.nombre}</div>
            <small style="color: var(--aeris-muted);">${p.inspiracion || "Sin inspiración cargada"}</small>
          </td>
          <td>
            <span class="badge ${p.genero === "mujer" ? "bg-danger-subtle text-danger-emphasis" : "bg-info-subtle text-info-emphasis"} text-uppercase">
              ${p.genero || "hombre"}
            </span>
          </td>
          <td>
            <div class="input-group input-group-sm" style="max-width: 155px;">
              <input type="text" class="form-control precio-inline-input" id="precio_${p.id}" value="${p.precio || ""}" placeholder="$0">
              <button class="btn btn-outline-aeris" type="button" title="Guardar precio" onclick="guardarPrecioRapido('${p.id}')">
                <i class="bi bi-check-lg"></i>
              </button>
            </div>
          </td>
          <td>
            <select class="form-select form-select-sm estado-select ${claseSelectEstado(estadoActual)}" onchange="cambiarEstadoRapido('${p.id}', this)">
              <option value="disponible" ${estadoActual === "disponible" ? "selected" : ""}>🟢 Disponible</option>
              <option value="agotado" ${estadoActual === "agotado" ? "selected" : ""}>🔴 SIN STOCK</option>
              <option value="oculto" ${estadoActual === "oculto" ? "selected" : ""}>⚪ Oculto</option>
            </select>
          </td>
          <td class="text-end">
            <div class="btn-group btn-group-sm">
              <button class="btn btn-outline-aeris" title="Editar ficha completa" onclick="abrirModalEditor('${p.id}')">
                <i class="bi bi-pencil"></i>
              </button>
              <button class="btn btn-outline-danger" title="Eliminar permanentemente" onclick="eliminarPerfume('${p.id}', '${(p.nombre || "").replace(/'/g, "\'")}')">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

async function cargarInventarioAdmin() {
  const snapshot = await db.collection("perfumes").get();
  const alertaInit = document.getElementById("alertaInicializar");

  if (snapshot.empty) {
    inventarioAdmin = [];
    if (alertaInit) alertaInit.classList.remove("d-none");
    actualizarEstadisticas();
    renderizarTablaAdmin();
    return;
  }

  if (alertaInit) alertaInit.classList.add("d-none");

  const lista = [];
  snapshot.forEach((doc) => {
    lista.push({ id: doc.id, ...doc.data() });
  });

  inventarioAdmin = lista.sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "", "es"));
  actualizarEstadisticas();
  renderizarTablaAdmin();
}

async function cambiarEstadoRapido(id, selectEl) {
  const nuevoEstado = selectEl.value;
  selectEl.className = `form-select form-select-sm estado-select ${claseSelectEstado(nuevoEstado)}`;

  try {
    await db.collection("perfumes").doc(id).update({ estado: nuevoEstado });
    const item = inventarioAdmin.find((p) => p.id === id);
    if (item) item.estado = nuevoEstado;
    actualizarEstadisticas();
    mostrarToast(`Estado actualizado a: ${nuevoEstado.toUpperCase()}`);
  } catch (err) {
    alert("Error al actualizar estado: " + err.message);
  }
}

async function guardarPrecioRapido(id) {
  const input = document.getElementById(`precio_${id}`);
  if (!input) return;
  const nuevoPrecio = input.value.trim();

  try {
    await db.collection("perfumes").doc(id).update({ precio: nuevoPrecio });
    const item = inventarioAdmin.find((p) => p.id === id);
    if (item) item.precio = nuevoPrecio;
    mostrarToast(`Precio actualizado: ${nuevoPrecio}`);
  } catch (err) {
    alert("Error al guardar precio: " + err.message);
  }
}

async function eliminarPerfume(id, nombre) {
  const ok = confirm(`¿Seguro que querés ELIMINAR PERMANENTEMENTE "${nombre}" del catálogo?\n\nSi solo se quedó sin stock temporalmente, te conviene cambiar su estado a "SIN STOCK".`);
  if (!ok) return;

  try {
    await db.collection("perfumes").doc(id).delete();
    inventarioAdmin = inventarioAdmin.filter((p) => p.id !== id);
    actualizarEstadisticas();
    renderizarTablaAdmin();
    mostrarToast(`"${nombre}" eliminado del catálogo`);
  } catch (err) {
    alert("Error al eliminar: " + err.message);
  }
}

function abrirModalEditor(id = null) {
  const modalEl = document.getElementById("modalEditorPerfume");
  const tituloEl = document.getElementById("modalEditorTitulo");
  imagenComprimidaBase64 = "";
  document.getElementById("editFotoFile").value = "";

  if (!id) {
    tituloEl.textContent = "Agregar Nuevo Perfume";
    document.getElementById("editId").value = "";
    document.getElementById("editArchivoExistente").value = "";
    document.getElementById("editCarpetaExistente").value = "";
    document.getElementById("editNombre").value = "";
    document.getElementById("editGenero").value = "hombre";
    document.getElementById("editPrecio").value = "";
    document.getElementById("editEstado").value = "disponible";
    document.getElementById("editInspiracion").value = "";
    document.getElementById("editFamilia").value = "";
    document.getElementById("editNotas").value = "";
    document.getElementById("editImagenUrl").value = "";
    document.getElementById("editPreviewImg").src = "./img/logo.png";
  } else {
    const p = inventarioAdmin.find((item) => item.id === id);
    if (!p) return;

    tituloEl.textContent = `Editar: ${p.nombre}`;
    document.getElementById("editId").value = p.id;
    document.getElementById("editArchivoExistente").value = p.archivo || "";
    document.getElementById("editCarpetaExistente").value = p.carpeta || "";
    document.getElementById("editNombre").value = p.nombre || "";
    document.getElementById("editGenero").value = (p.genero || "hombre").toLowerCase();
    document.getElementById("editPrecio").value = p.precio || "";
    document.getElementById("editEstado").value = p.estado || "disponible";
    document.getElementById("editInspiracion").value = p.inspiracion || "";
    document.getElementById("editFamilia").value = p.familia || "";
    document.getElementById("editNotas").value = p.notas || "";
    document.getElementById("editImagenUrl").value = p.imagenUrl || "";

    const carpeta = (p.genero || "").toLowerCase() === "mujer" ? "MUJER JPG" : "HOMBRE JPG";
    document.getElementById("editPreviewImg").src = obtenerRutaImagen(p, carpeta);
  }

  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
}

document.addEventListener("DOMContentLoaded", () => {
  const seccionLogin = document.getElementById("seccionLogin");
  const seccionPanel = document.getElementById("seccionPanel");
  const btnSalir = document.getElementById("btnCerrarSesion");

  // Escuchar sesión de Firebase Auth
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      seccionLogin.classList.add("d-none");
      seccionPanel.classList.remove("d-none");
      btnSalir.classList.remove("d-none");
      await cargarInventarioAdmin();
    } else {
      seccionLogin.classList.remove("d-none");
      seccionPanel.classList.add("d-none");
      btnSalir.classList.add("d-none");
    }
  });

  // Formulario Login
  document.getElementById("formLogin").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const pass = document.getElementById("loginPassword").value;
    const errBox = document.getElementById("loginError");
    errBox.classList.add("d-none");

    try {
      await auth.signInWithEmailAndPassword(email, pass);
    } catch (err) {
      errBox.textContent = "Correo o contraseña incorrectos. Verificá tus datos de Firebase Authentication.";
      errBox.classList.remove("d-none");
    }
  });

  // Cerrar sesión
  btnSalir.addEventListener("click", () => {
    auth.signOut();
  });

  // Importación inicial de los 57 perfumes existentes a Firestore
  const btnImportar = document.getElementById("btnImportarInicial");
  if (btnImportar) {
    btnImportar.addEventListener("click", async () => {
      btnImportar.disabled = true;
      btnImportar.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Importando catálogo...`;

      try {
        const batch = db.batch();
        catalogoRespaldoHombre.forEach((p) => {
          const ref = db.collection("perfumes").doc();
          batch.set(ref, {
            nombre: p.nombre,
            genero: "hombre",
            precio: p.precio || "",
            inspiracion: p.inspiracion || "",
            familia: p.familia || "",
            notas: p.notas || "",
            archivo: p.archivo || "",
            carpeta: "HOMBRE JPG",
            imagenUrl: "",
            estado: "disponible"
          });
        });
        catalogoRespaldoMujer.forEach((p) => {
          const ref = db.collection("perfumes").doc();
          batch.set(ref, {
            nombre: p.nombre,
            genero: "mujer",
            precio: p.precio || "",
            inspiracion: p.inspiracion || "",
            familia: p.familia || "",
            notas: p.notas || "",
            archivo: p.archivo || "",
            carpeta: "MUJER JPG",
            imagenUrl: "",
            estado: "disponible"
          });
        });

        await batch.commit();
        mostrarToast("¡57 perfumes importados correctamente a la nube!");
        await cargarInventarioAdmin();
      } catch (err) {
        alert("Error al importar: " + err.message + "\n\nVerificá que las Reglas de Firestore permitan escritura.");
        btnImportar.disabled = false;
        btnImportar.innerHTML = `<i class="bi bi-magic me-1"></i> Cargar mis 57 perfumes ahora`;
      }
    });
  }

  // Vista previa al seleccionar foto desde dispositivo
  document.getElementById("editFotoFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      imagenComprimidaBase64 = await comprimirImagenArchivo(file);
      document.getElementById("editPreviewImg").src = imagenComprimidaBase64;
    } catch (err) {
      alert("No se pudo procesar la imagen seleccionada.");
    }
  });

  // Vista previa al pegar URL
  document.getElementById("editImagenUrl").addEventListener("input", (e) => {
    const url = e.target.value.trim();
    if (url && !imagenComprimidaBase64) {
      document.getElementById("editPreviewImg").src = url;
    }
  });

  // Guardar perfume nuevo o editado
  document.getElementById("formEditorPerfume").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btnGuardar = document.getElementById("btnGuardarPerfume");
    btnGuardar.disabled = true;

    const id = document.getElementById("editId").value;
    const genero = document.getElementById("editGenero").value;
    const urlManual = document.getElementById("editImagenUrl").value.trim();
    const imagenFinal = imagenComprimidaBase64 || urlManual;

    const datos = {
      nombre: document.getElementById("editNombre").value.trim(),
      genero: genero,
      precio: document.getElementById("editPrecio").value.trim(),
      estado: document.getElementById("editEstado").value,
      inspiracion: document.getElementById("editInspiracion").value.trim(),
      familia: document.getElementById("editFamilia").value.trim(),
      notas: document.getElementById("editNotas").value.trim(),
      archivo: document.getElementById("editArchivoExistente").value,
      carpeta: document.getElementById("editCarpetaExistente").value || (genero === "mujer" ? "MUJER JPG" : "HOMBRE JPG"),
      imagenUrl: imagenFinal
    };

    try {
      if (id) {
        await db.collection("perfumes").doc(id).update(datos);
        mostrarToast("Perfume actualizado correctamente");
      } else {
        await db.collection("perfumes").add(datos);
        mostrarToast("¡Nuevo perfume agregado al catálogo!");
      }

      const modalEl = document.getElementById("modalEditorPerfume");
      bootstrap.Modal.getOrCreateInstance(modalEl).hide();
      await cargarInventarioAdmin();
    } catch (err) {
      alert("Error al guardar perfume: " + err.message);
    } finally {
      btnGuardar.disabled = false;
    }
  });

  // Filtros en vivo
  document.getElementById("adminBuscador").addEventListener("input", renderizarTablaAdmin);
  document.getElementById("adminFiltroGenero").addEventListener("change", renderizarTablaAdmin);
  document.getElementById("adminFiltroEstado").addEventListener("change", renderizarTablaAdmin);
});