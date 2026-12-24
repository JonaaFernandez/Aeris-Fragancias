function mostrarModalAeris({
  titulo = "Aviso",
  mensaje = "",
  tipo = "info",
  textoConfirmar = "Aceptar",
  textoCancelar = "Cancelar"
}) {
  return new Promise((resolve) => {
    const backdrop = document.getElementById("aerisModalBackdrop");
    const titleEl = document.getElementById("aerisModalTitle");
    const bodyEl = document.getElementById("aerisModalBody");
    const actionsEl = document.getElementById("aerisModalActions");
    const closeBtn = document.getElementById("aerisModalClose");

    if (!backdrop || !titleEl || !bodyEl || !actionsEl) {
      resolve(true);
      return;
    }

    const iconClass = tipo === "danger"
      ? "bi-exclamation-triangle-fill text-danger"
      : tipo === "confirm"
        ? "bi-question-circle-fill text-warning"
        : "bi-info-circle-fill text-warning";

    titleEl.innerHTML = `<i class="bi ${iconClass}"></i><span>${titulo}</span>`;
    bodyEl.textContent = mensaje;
    actionsEl.innerHTML = "";

    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
      document.removeEventListener("keydown", onKeyDown);
      backdrop.removeEventListener("click", onBackdropClick);
      resolve(result);
    };

    const onKeyDown = (e) => {
      if (e.key === "Escape") finish(tipo === "confirm" ? false : true);
    };
    const onBackdropClick = (e) => {
      if (e.target === backdrop) finish(tipo === "confirm" ? false : true);
    };

    if (tipo === "confirm") {
      const btnCancel = document.createElement("button");
      btnCancel.type = "button";
      btnCancel.className = "btn btn-outline-aeris btn-sm px-3";
      btnCancel.textContent = textoCancelar;
      btnCancel.addEventListener("click", () => finish(false));
      actionsEl.appendChild(btnCancel);
    }

    const btnOk = document.createElement("button");
    btnOk.type = "button";
    btnOk.className = tipo === "danger" ? "btn btn-danger btn-sm px-3" : "btn btn-aeris btn-sm px-4";
    btnOk.textContent = textoConfirmar;
    btnOk.addEventListener("click", () => finish(true));
    actionsEl.appendChild(btnOk);

    if (closeBtn) {
      closeBtn.onclick = () => finish(tipo === "confirm" ? false : true);
    }

    document.addEventListener("keydown", onKeyDown);
    backdrop.addEventListener("click", onBackdropClick);

    backdrop.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => backdrop.classList.add("is-open"));
  });
}
function mostrarAlertaModal(mensaje, titulo = "Aviso", tipo = "info") {
  return mostrarModalAeris({ titulo, mensaje, tipo });
}
function mostrarConfirmModal(mensaje, titulo = "Confirmar accion", peligro = false) {
  return mostrarModalAeris({
    titulo,
    mensaje,
    tipo: peligro ? "danger" : "confirm",
    textoConfirmar: peligro ? "Eliminar" : "Confirmar",
    textoCancelar: "Cancelar"
  });
}

const EMAIL_VENDEDOR_MARCOS = "marcos@aeris.com";
let esModoVendedor = false;
let usuarioActualEmail = "";

let inventarioAdmin = [];
let ventasAdmin = [];
let imagenComprimidaBase64 = "";

const REGLAS_REPARTO = {
  jona_20_30: {
    texto: "Stock Jona / Constanza → 30% Marcos | 70% Jona/Constanza (50% costo + 20% gan.)",
    soloMarcos: true
  },
  adrian_50_50: {
    texto: "Stock Adrián → 50% Ganancia Marcos | 50% Recupera Adrián",
    soloMarcos: true
  },
  coni_jona_100: {
    texto: "Stock Jona / Constanza → 100% Jona/Constanza",
    soloConiJona: true
  },
  coni_jona_adrian_50_50: {
    texto: "Stock Adrián → 50% Jona/Constanza | 50% Recupera Adrián",
    soloConiJona: true
  }
};

function mostrarToast(mensaje) {
  const toastEl = document.getElementById("adminToast");
  const msgEl = document.getElementById("adminToastMsg");
  if (!toastEl || !msgEl) return;
  msgEl.textContent = mensaje;
  const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2800 });
  toast.show();
}

function copiarLinkVendedor(vendedor) {
  const base = window.location.origin + window.location.pathname.replace(/admin\.html$/i, "index.html");
  const urlFinal = vendedor ? `${base}?v=${encodeURIComponent(vendedor)}` : base;
  navigator.clipboard.writeText(urlFinal).then(() => {
    mostrarToast(`Link copiado: ${urlFinal}`);
  }).catch(() => {
    prompt("Copiá este link para compartir:", urlFinal);
  });
}

function parsearPrecioNumero(textoPrecio) {
  if (!textoPrecio) return 0;
  const limpio = String(textoPrecio).replace(/[^0-9]/g, "");
  return limpio ? parseInt(limpio, 10) : 0;
}

function formatearMonedaArs(num) {
  const n = Math.round(Number(num) || 0);
  return "$" + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function obtenerStockNumerico(perfume) {
  if (typeof perfume.stock === "number" && !isNaN(perfume.stock)) {
    return Math.max(0, Math.floor(perfume.stock));
  }
  return (perfume.estado || "disponible") === "agotado" ? 0 : 1;
}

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
  const unidades = inventarioAdmin.reduce((acc, p) => {
    if ((p.estado || "disponible") === "oculto") return acc;
    return acc + obtenerStockNumerico(p);
  }, 0);
  const ultimaUnidad = inventarioAdmin.filter((p) => {
    const est = p.estado || "disponible";
    return est !== "oculto" && obtenerStockNumerico(p) === 1;
  }).length;

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statDisponibles").textContent = disponibles;
  document.getElementById("statAgotados").textContent = agotados;

  const statUnidades = document.getElementById("statUnidades");
  if (statUnidades) statUnidades.textContent = unidades;

  const statUltimaUnidad = document.getElementById("statUltimaUnidad");
  if (statUltimaUnidad) statUltimaUnidad.textContent = ultimaUnidad;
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
    const stockVal = obtenerStockNumerico(p);

    let coincideEst = true;
    if (filtroEst === "ultima") {
      coincideEst = est !== "oculto" && stockVal === 1;
    } else if (filtroEst !== "todos") {
      coincideEst = est === filtroEst;
    }

    return coincideTexto && coincideGen && coincideEst;
  });

  if (filtrados.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4" style="color: var(--aeris-muted);">No hay perfumes que coincidan con ese filtro.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtrados
    .map((p) => {
      const carpeta = (p.genero || "").toLowerCase() === "mujer" ? "MUJER JPG" : "HOMBRE JPG";
      const imgSrc = obtenerRutaImagen(p, carpeta);
      const estadoActual = p.estado || "disponible";
      const stockActual = obtenerStockNumerico(p);
      const etiqHtml = p.etiqueta ? `<span class="badge text-bg-warning ms-1" style="font-size: 0.7rem;">${p.etiqueta}</span>` : "";

      let stockColorClass = "text-success";
      let rowHighlightStyle = "";
      let alertaBadge = "";
      if (stockActual === 0) {
        stockColorClass = "text-danger";
        rowHighlightStyle = "background-color: rgba(220, 38, 38, 0.08);";
        alertaBadge = `<span class="badge bg-danger mt-1" style="font-size: 0.65rem;">Sin stock</span>`;
      } else if (stockActual === 1) {
        stockColorClass = "text-warning";
        rowHighlightStyle = "background-color: rgba(245, 158, 11, 0.08);";
        alertaBadge = `<span class="badge bg-warning text-dark mt-1" style="font-size: 0.65rem;">Última unidad</span>`;
      }

      const stockControlHtml = esModoVendedor
        ? `<div class="text-center">
             <span class="fw-bold fs-6 ${stockColorClass}">${stockActual}</span>
             <div>${alertaBadge}</div>
           </div>`
        : `<div class="d-flex flex-column align-items-start">
             <div class="input-group input-group-sm" style="width: 112px;">
               <button class="btn btn-outline-aeris px-2" type="button" title="Restar 1" onclick="ajustarStockRapido('${p.id}', -1)">
                 <i class="bi bi-dash"></i>
               </button>
               <input type="text" readonly class="form-control text-center fw-bold ${stockColorClass}" style="background-color: rgba(19, 36, 34, 0.85); border-color: rgba(235, 211, 158, 0.35);" id="stock_${p.id}" value="${stockActual}">
               <button class="btn btn-outline-aeris px-2" type="button" title="Sumar 1" onclick="ajustarStockRapido('${p.id}', 1)">
                 <i class="bi bi-plus"></i>
               </button>
             </div>
             ${alertaBadge}
           </div>`;

      return `
        <tr style="${rowHighlightStyle}">
          <td>
            <img src="${imgSrc}" alt="${p.nombre}" class="thumb-admin" onerror="this.src='./img/logo.png'">
          </td>
          <td>
            <div class="fw-semibold" style="color: var(--aeris-text);">${p.nombre} ${etiqHtml}</div>
            <small style="color: var(--aeris-muted);">${p.inspiracion || "Sin inspiración cargada"}</small>
          </td>
          <td>
            <span class="badge ${p.genero === "mujer" ? "bg-danger-subtle text-danger-emphasis" : "bg-info-subtle text-info-emphasis"} text-uppercase">
              ${p.genero || "hombre"}
            </span>
          </td>
          <td>
            ${esModoVendedor
              ? `<span class="fw-bold" style="color: var(--aeris-gold);">${p.precio || "—"}</span>`
              : `<div class="input-group input-group-sm" style="max-width: 150px;">
                  <input type="text" class="form-control precio-inline-input" id="precio_${p.id}" value="${p.precio || ""}" placeholder="$0">
                  <button class="btn btn-outline-aeris" type="button" title="Guardar precio" onclick="guardarPrecioRapido('${p.id}')">
                    <i class="bi bi-check-lg"></i>
                  </button>
                </div>`
            }
          </td>
          <td>
            ${stockControlHtml}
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
              <button class="btn btn-outline-success" title="Registrar venta de este perfume" onclick="abrirModalVenta('${p.id}')">
                <i class="bi bi-currency-dollar"></i> Vender
              </button>
              ${esModoVendedor ? "" : `
              <button class="btn btn-outline-aeris" title="Editar ficha completa" onclick="abrirModalEditor('${p.id}')">
                <i class="bi bi-pencil"></i>
              </button>
              <button class="btn btn-outline-danger" title="Eliminar permanentemente" onclick="eliminarPerfume('${p.id}', '${(p.nombre || "").replace(/'/g, "\\'")}')">
                <i class="bi bi-trash"></i>
              </button>`}
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function actualizarDatalistPerfumes() {
  const dl = document.getElementById("listaPerfumesDatalist");
  if (!dl) return;
  dl.innerHTML = inventarioAdmin
    .map((p) => `<option value="${p.nombre}">`)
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
  actualizarDatalistPerfumes();
  actualizarEstadisticas();
  renderizarTablaAdmin();
}

async function cargarVentasAdmin() {
  try {
    const snap = await db.collection("ventas").orderBy("timestamp", "desc").get();
    ventasAdmin = [];
    snap.forEach((doc) => {
      ventasAdmin.push({ id: doc.id, ...doc.data() });
    });
  } catch (err) {
    const snap = await db.collection("ventas").get();
    ventasAdmin = [];
    snap.forEach((doc) => {
      ventasAdmin.push({ id: doc.id, ...doc.data() });
    });
    ventasAdmin.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }

  renderizarTablaVentas();
}

function renderizarTablaVentas() {
  const tbody = document.getElementById("tablaVentasBody");
  if (!tbody) return;

  const totalFacturado = ventasAdmin.reduce((acc, v) => acc + (Number(v.precioNum) || 0), 0);
  const totalMarcos = ventasAdmin.reduce((acc, v) => acc + (Number(v.gananciaMarcosNum ?? v.comisionNum) || 0), 0);
  const totalJona = ventasAdmin.reduce((acc, v) => {
    if (v.reglaCodigo === "jona_20_30" || v.reglaCodigo === "coni_jona_100") {
      return acc + (Number(v.recuperaDuenoNum) || 0);
    }
    if (v.reglaCodigo === "coni_jona_adrian_50_50") {
      return acc + (Number(v.aporteConiJonaNum) || Math.round((Number(v.precioNum) || 0) * 0.50));
    }
    return acc;
  }, 0);

  document.getElementById("statVentasTotal").textContent = formatearMonedaArs(totalFacturado);
  document.getElementById("statVentasMarcos").textContent = formatearMonedaArs(totalMarcos);
  document.getElementById("statVentasJona").textContent = formatearMonedaArs(totalJona);

  if (ventasAdmin.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4" style="color: var(--aeris-muted);">Aún no hay ventas registradas.</td></tr>`;
    return;
  }

  tbody.innerHTML = ventasAdmin
    .map((v) => {
      const marcosVal = Number(v.gananciaMarcosNum ?? v.comisionNum) || 0;
      const duenoVal = Number(v.recuperaDuenoNum ?? Math.max(0, (Number(v.precioNum) || 0) - marcosVal)) || 0;
      return `
        <tr>
          <td class="small" style="color: var(--aeris-muted);">${v.fechaTexto || "—"}</td>
          <td class="fw-semibold">${v.perfumeNombre || "—"}</td>
          <td><span class="badge bg-secondary">${v.vendedor || "—"}</span></td>
          <td class="small">${v.reglaTexto || "—"}</td>
          <td class="fw-bold" style="color: var(--aeris-gold);">${formatearMonedaArs(v.precioNum)}</td>
          <td class="text-info fw-semibold">${formatearMonedaArs(marcosVal)}</td>
          <td class="text-success fw-semibold">${formatearMonedaArs(duenoVal)}</td>
          <td class="small" style="color: var(--aeris-muted); max-width: 190px;">${v.comentario ? v.comentario : "—"}</td>
          <td class="text-end">
            ${esModoVendedor
              ? `<span class="text-muted small"><i class="bi bi-lock"></i></span>`
              : `<button class="btn btn-sm btn-outline-danger" title="Borrar registro" onclick="eliminarVenta('${v.id}')">
                  <i class="bi bi-trash"></i>
                </button>`
            }
          </td>
        </tr>
      `;
    })
    .join("");
}

async function eliminarVenta(id) {
  if (esModoVendedor) { alert("No tenés permisos para eliminar ventas."); return; }
  if (!confirm("¿Eliminar este registro de venta?")) return;
  try {
    await db.collection("ventas").doc(id).delete();
    ventasAdmin = ventasAdmin.filter((v) => v.id !== id);
    renderizarTablaVentas();
    mostrarToast("Registro de venta eliminado");
  } catch (err) {
    alert("Error al eliminar venta: " + err.message);
  }
}

async function ajustarStockRapido(id, delta) {
  if (esModoVendedor) {
    mostrarAlertaModal("No tenés permisos para modificar el stock.", "Acceso denegado", "danger");
    return;
  }
  const item = inventarioAdmin.find((p) => p.id === id);
  if (!item) return;

  const stockAnterior = obtenerStockNumerico(item);
  const nuevoStock = Math.max(0, stockAnterior + delta);
  if (nuevoStock === stockAnterior && delta < 0) return;

  const updateData = { stock: nuevoStock };
  const estadoActual = item.estado || "disponible";

  // Sincronización automática con la tienda pública (sin pisar si está oculto)
  if (estadoActual !== "oculto") {
    if (nuevoStock === 0) {
      updateData.estado = "agotado";
    } else if (estadoActual === "agotado" && nuevoStock > 0) {
      updateData.estado = "disponible";
    }
  }

  try {
    await db.collection("perfumes").doc(id).update(updateData);
    item.stock = nuevoStock;
    if (updateData.estado) item.estado = updateData.estado;
    actualizarEstadisticas();
    renderizarTablaAdmin();

    if (updateData.estado === "agotado") {
      mostrarToast(`Stock en 0 → "${item.nombre}" pasó a SIN STOCK`);
    } else if (updateData.estado === "disponible") {
      mostrarToast(`Stock: ${nuevoStock} → "${item.nombre}" volvió a DISPONIBLE`);
    } else {
      mostrarToast(`Stock actualizado: ${item.nombre} (${nuevoStock} u.)`);
    }
  } catch (err) {
    mostrarAlertaModal("Error al actualizar stock: " + err.message, "Error", "danger");
  }
}

async function cambiarEstadoRapido(id, selectEl) {
  const nuevoEstado = selectEl.value;
  selectEl.className = `form-select form-select-sm estado-select ${claseSelectEstado(nuevoEstado)}`;

  try {
    const updateData = { estado: nuevoEstado };
    const item = inventarioAdmin.find((p) => p.id === id);

    // Mantener coherencia básica entre estado y stock si se cambia manualmente
    if (nuevoEstado === "agotado") {
      updateData.stock = 0;
    } else if (nuevoEstado === "disponible" && item && obtenerStockNumerico(item) === 0) {
      updateData.stock = 1;
    }

    await db.collection("perfumes").doc(id).update(updateData);
    if (item) {
      item.estado = nuevoEstado;
      if (typeof updateData.stock === "number") item.stock = updateData.stock;
    }
    actualizarEstadisticas();
    renderizarTablaAdmin();
    mostrarToast(`Estado actualizado a: ${nuevoEstado.toUpperCase()}`);
  } catch (err) {
    alert("Error al actualizar estado: " + err.message);
  }
}

async function guardarPrecioRapido(id) {
  if (esModoVendedor) { alert("No tenés permisos para modificar precios."); return; }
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
  if (esModoVendedor) { alert("No tenés permisos para eliminar perfumes."); return; }
  const ok = confirm(`¿Seguro que querés ELIMINAR PERMANENTEMENTE "${nombre}" del catálogo?\n\nSi solo se quedó sin stock temporalmente, te conviene bajar el stock a 0.`);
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
  if (esModoVendedor) { alert("No tenés permisos para editar el catálogo."); return; }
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
    document.getElementById("editStock").value = "1";
    document.getElementById("editEstado").value = "disponible";
    document.getElementById("editEtiqueta").value = "";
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
    document.getElementById("editStock").value = obtenerStockNumerico(p);
    document.getElementById("editEstado").value = p.estado || "disponible";
    document.getElementById("editEtiqueta").value = p.etiqueta || "";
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

function sincronizarReglasPorVendedor(reglaPreferida = "") {
  const vendedorSelect = document.getElementById("ventaVendedor");
  const reglaSelect = document.getElementById("ventaRegla");
  const grupoRegla = document.getElementById("grupoVentaRegla");
  if (!vendedorSelect || !reglaSelect) return;

  const vendedorActual = esModoVendedor ? "Marcos" : vendedorSelect.value;

  if (vendedorActual === "Constanza y Jona") {
    if (grupoRegla) grupoRegla.classList.remove("d-none");
    reglaSelect.innerHTML = `
      <option value="coni_jona_100">${REGLAS_REPARTO.coni_jona_100.texto}</option>
      <option value="coni_jona_adrian_50_50">${REGLAS_REPARTO.coni_jona_adrian_50_50.texto}</option>
    `;
    reglaSelect.disabled = false;
    if (reglaPreferida === "coni_jona_100" || reglaPreferida === "coni_jona_adrian_50_50") {
      reglaSelect.value = reglaPreferida;
    } else {
      reglaSelect.value = "coni_jona_100";
    }
  } else {
    if (grupoRegla) grupoRegla.classList.remove("d-none");
    reglaSelect.innerHTML = `
      <option value="jona_20_30">${REGLAS_REPARTO.jona_20_30.texto}</option>
      <option value="adrian_50_50">${REGLAS_REPARTO.adrian_50_50.texto}</option>
    `;
    reglaSelect.disabled = false;
    if (reglaPreferida === "jona_20_30" || reglaPreferida === "adrian_50_50") {
      reglaSelect.value = reglaPreferida;
    } else {
      reglaSelect.value = "jona_20_30";
    }
  }
}

function recalcularPreviewComision() {
  const precio = Number(document.getElementById("ventaPrecioNum").value) || 0;
  const vendedor = esModoVendedor ? "Marcos" : document.getElementById("ventaVendedor").value;
  const reglaCodigo = document.getElementById("ventaRegla").value || (vendedor === "Constanza y Jona" ? "coni_jona_100" : "jona_20_30");

  let gananciaMarcosNum = 0;
  let recuperaDuenoNum = 0;
  let aporteConiJonaNum = 0;
  let aporteAdrianNum = 0;
  let reglaTexto = "";
  let detalle = "";

  if (reglaCodigo === "coni_jona_100") {
    gananciaMarcosNum = 0;
    recuperaDuenoNum = precio;
    aporteConiJonaNum = precio;
    aporteAdrianNum = 0;
    reglaTexto = REGLAS_REPARTO.coni_jona_100.texto;
    detalle = "Venta de Constanza y Jona (stock propio): 100% queda para ustedes (0% Marcos)";
  } else if (reglaCodigo === "coni_jona_adrian_50_50") {
    gananciaMarcosNum = 0;
    aporteAdrianNum = Math.round(precio * 0.50);
    aporteConiJonaNum = precio - aporteAdrianNum;
    recuperaDuenoNum = aporteAdrianNum;
    reglaTexto = REGLAS_REPARTO.coni_jona_adrian_50_50.texto;
    detalle = `Desglose: ${formatearMonedaArs(aporteConiJonaNum)} (50% Jona/Constanza) + ${formatearMonedaArs(aporteAdrianNum)} (50% recupera Adrián)`;
  } else if (reglaCodigo === "jona_20_30") {
    gananciaMarcosNum = Math.round(precio * 0.30);
    const costo = Math.round(precio * 0.50);
    const ganJona = Math.round(precio * 0.20);
    recuperaDuenoNum = costo + ganJona;
    aporteConiJonaNum = recuperaDuenoNum;
    aporteAdrianNum = 0;
    reglaTexto = REGLAS_REPARTO.jona_20_30.texto;
    detalle = `Desglose Jona/Constanza: ${formatearMonedaArs(costo)} (50% costo) + ${formatearMonedaArs(ganJona)} (20% ganancia)`;
  } else {
    gananciaMarcosNum = Math.round(precio * 0.50);
    recuperaDuenoNum = precio - gananciaMarcosNum;
    aporteConiJonaNum = 0;
    aporteAdrianNum = recuperaDuenoNum;
    reglaTexto = REGLAS_REPARTO.adrian_50_50.texto;
    detalle = "50% ganancia para Marcos y 50% recupero para Adrián";
  }

  document.getElementById("ventaPreviewMarcos").textContent = formatearMonedaArs(gananciaMarcosNum);
  document.getElementById("ventaPreviewDueno").textContent = formatearMonedaArs(recuperaDuenoNum);
  document.getElementById("ventaPreviewDetalle").textContent = detalle;

  return {
    vendedor,
    reglaCodigo,
    reglaTexto,
    gananciaMarcosNum,
    recuperaDuenoNum,
    aporteConiJonaNum,
    aporteAdrianNum,
    detalle
  };
}

function abrirModalVenta(perfumeId = "") {
  const modalEl = document.getElementById("modalRegistrarVenta");
  const precioInput = document.getElementById("ventaPrecioNum");
  const vendedorSelect = document.getElementById("ventaVendedor");
  const lockHint = document.getElementById("ventaPrecioLockHint");

  document.getElementById("ventaPerfumeId").value = perfumeId || "";
  document.getElementById("ventaMarcarSinStock").checked = false;
  const comEl = document.getElementById("ventaComentario");
  if (comEl) comEl.value = "";

  if (esModoVendedor) {
    precioInput.readOnly = true;
    precioInput.style.opacity = "0.8";
    if (lockHint) lockHint.classList.remove("d-none");
    vendedorSelect.value = "Marcos";
    vendedorSelect.disabled = true;
  } else {
    precioInput.readOnly = false;
    precioInput.style.opacity = "1";
    if (lockHint) lockHint.classList.add("d-none");
    vendedorSelect.disabled = false;
    if (!vendedorSelect.value) vendedorSelect.value = "Marcos";
  }

  sincronizarReglasPorVendedor("jona_20_30");

  if (perfumeId) {
    const p = inventarioAdmin.find((item) => item.id === perfumeId);
    if (p) {
      document.getElementById("ventaPerfumeNombre").value = p.nombre || "";
      precioInput.value = parsearPrecioNumero(p.precio);
    }
  } else {
    document.getElementById("ventaPerfumeNombre").value = "";
    precioInput.value = "";
  }

  recalcularPreviewComision();
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

// Importa los 14 perfumes nuevos a Firebase sin duplicar los ya existentes
async function subirPerfumesNuevosFirebase() {
  if (esModoVendedor) {
    mostrarAlertaModal("No tenés permisos para importar perfumes.", "Acceso denegado", "danger");
    return;
  }
  const btn = document.getElementById("btnSubir14Nuevos");
  if (typeof db === "undefined") {
    mostrarAlertaModal("Firebase no está conectado.", "Error de conexión", "danger");
    return;
  }

  const nuevosPerfumes = [
    // --- HOMBRE (10 nuevos) ---
    { archivo: "Adventure x 120 ml.jpg", nombre: "Adventure x 120 ml", genero: "hombre", carpeta: "HOMBRE JPG", inspiracion: "Aventus - Creed", familia: "🌳 Amaderado • 🍓 Frutal", notas: "Piña, bergamota, grosellas negras, manzana, abedul, pachulí, jazmín, almizcle, musgo de roble y ámbar gris.", precio: "$54.800", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Cologne Green x 100 ml.jpg", nombre: "Cologne Green x 100 ml", genero: "hombre", carpeta: "HOMBRE JPG", inspiracion: "Polo Green - Ralph Lauren", familia: "🌳 Amaderado • 🌿 Aromático", notas: "Pino, albahaca, bergamota, cuero, tabaco, musgo de roble, pachulí y vetiver.", precio: "$32.400", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Cologne Orange x 100 ml.jpg", nombre: "Cologne Orange x 100 ml", genero: "hombre", carpeta: "HOMBRE JPG", inspiracion: "Terre d'Hermès / Acqua di Parma Colonia", familia: "🍋 Cítrico • 🌳 Amaderado", notas: "Naranja amarga, bergamota, pomelo, pimienta, vetiver, cedro y pachulí.", precio: "$32.400", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Born In Roma Intense x 100 ml.jpg", nombre: "Born In Roma Intense x 100 ml", genero: "hombre", carpeta: "HOMBRE JPG", inspiracion: "Born in Roma Uomo Intense - Valentino", familia: "🕌 Oriental • 🍬 Dulce", notas: "Vainilla bourbon, lavanda y vetiver ahumado.", precio: "$54.800", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Horse Blue x 90 ml.jpg", nombre: "Horse Blue x 90 ml", genero: "hombre", carpeta: "HOMBRE JPG", inspiracion: "Polo Blue - Ralph Lauren", familia: "🌊 Acuático • 🌿 Aromático", notas: "Melón, pepino, mandarina, albahaca, salvia, gamuza, notas amaderadas y almizcle.", precio: "$39.400", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Horse Red x 90 ml.jpg", nombre: "Horse Red x 90 ml", genero: "hombre", carpeta: "HOMBRE JPG", inspiracion: "Polo Red - Ralph Lauren", familia: "🌳 Amaderado • 🌶️ Especiado", notas: "Arándano rojo, pomelo, limón italiano, azafrán, salvia, café, ámbar y notas amaderadas.", precio: "$35.400", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Jenko Homme x 100 ml.jpg", nombre: "Jenko Homme x 100 ml", genero: "hombre", carpeta: "HOMBRE JPG", inspiracion: "Kenzo Homme - Kenzo", familia: "🌊 Acuático • 🌳 Amaderado", notas: "Notas marinas, salvia, bergamota, pino, nuez moscada, cedro, sándalo y vetiver.", precio: "$42.000", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Luomo Dark x 100 ml.jpg", nombre: "Luomo Dark x 100 ml", genero: "hombre", carpeta: "HOMBRE JPG", inspiracion: "Ultra Male - Jean Paul Gaultier", familia: "🕌 Oriental • 🍬 Dulce", notas: "Pera, lavanda, menta, bergamota, canela, salvia, vainilla negra, ámbar y cedro.", precio: "$58.600", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Turin 24 x 120 ml.jpg", nombre: "Turin 24 x 120 ml", genero: "hombre", carpeta: "HOMBRE JPG", inspiracion: "Torino 21 / Torino 22 - Xerjoff", familia: "🌿 Aromático • 🍋 Fresco", notas: "Menta, limón, albahaca, tomillo, grosellas negras, romero, lavanda y almizcle.", precio: "$66.000", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Victorious Aqua x 100 ml.jpg", nombre: "Victorious Aqua x 100 ml", genero: "hombre", carpeta: "HOMBRE JPG", inspiracion: "Invictus Aqua - Paco Rabanne", familia: "🌊 Acuático • 🌳 Amaderado", notas: "Pomelo, yuzu, pimienta rosa, agua de mar, hojas de violeta, ámbar gris y madera de gaiac.", precio: "$47.000", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    // --- MUJER (4 nuevos) ---
    { archivo: "Bad Girl x 100 ml.jpg", nombre: "Bad Girl x 100 ml", genero: "mujer", carpeta: "MUJER JPG", inspiracion: "Good Girl - Carolina Herrera", familia: "🕌 Oriental • 🌸 Floral", notas: "Almendra, café, bergamota, nardos, jazmín sambac, haba tonka, cacao, vainilla y sándalo.", precio: "$47.200", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Lumiere x 110 ml.jpg", nombre: "Lumiere x 110 ml", genero: "mujer", carpeta: "MUJER JPG", inspiracion: "J'adore - Dior", familia: "🌸 Floral • 🍓 Frutal", notas: "Pera, melón, durazno, bergamota, jazmín, lirio de los valles, rosa, orquídea, almizcle y vainilla.", precio: "$40.600", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Yd12 Vip Night Club x 100 ml.jpg", nombre: "Yd12 Vip Night Club x 100 ml", genero: "mujer", carpeta: "MUJER JPG", inspiracion: "212 VIP Club Edition - Carolina Herrera", familia: "🌸 Floral • 🍓 Frutal", notas: "Grosellas negras, sorbete, cítricos, jazmín sambac, pachulí y almizcle blanco.", precio: "$43.200", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" },
    { archivo: "Parismania Fatale x 85 ml.jpg", nombre: "Parismania Fatale x 85 ml", genero: "mujer", carpeta: "MUJER JPG", inspiracion: "So Scandal! - Jean Paul Gaultier", familia: "🌸 Floral • 🍬 Dulce", notas: "Frambuesa, flor de azahar del naranjo, nardos, jazmín sambac y notas lácteas.", precio: "$43.600", imagenUrl: "", etiqueta: "", stock: 1, estado: "disponible" }
  ];

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span> Subiendo...`;
  }

  try {
    const snap = await db.collection("perfumes").get();
    const existentes = new Set();
    snap.forEach((doc) => {
      const data = doc.data();
      if (data.nombre) existentes.add(data.nombre.trim().toLowerCase());
    });

    let agregados = 0;
    let omitidos = 0;

    for (const p of nuevosPerfumes) {
      if (existentes.has(p.nombre.trim().toLowerCase())) {
        omitidos++;
        continue;
      }
      await db.collection("perfumes").add(p);
      agregados++;
    }

    await mostrarAlertaModal(
      `Se agregaron ${agregados} perfumes nuevos a Firebase (${omitidos} ya existían y se omitieron para no duplicar).`,
      "Importación completa",
      "info"
    );
    await cargarInventarioAdmin();
  } catch (err) {
    console.error("Error al subir perfumes nuevos:", err);
    mostrarAlertaModal("Hubo un error al subir los perfumes: " + err.message, "Error", "danger");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<i class="bi bi-cloud-arrow-up me-1"></i> Importar 14`;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const seccionLogin = document.getElementById("seccionLogin");
  const seccionPanel = document.getElementById("seccionPanel");
  const btnSalir = document.getElementById("btnCerrarSesion");

  auth.onAuthStateChanged(async (user) => {
    if (user) {
      usuarioActualEmail = (user.email || "").toLowerCase().trim();
      esModoVendedor = (usuarioActualEmail === EMAIL_VENDEDOR_MARCOS);

      const badgeRol = document.getElementById("badgeRolUsuario");
      const btnNuevo = document.getElementById("btnNuevoPerfume");
      const btnImportar14 = document.getElementById("btnSubir14Nuevos");
      if (badgeRol) {
        badgeRol.textContent = esModoVendedor ? "Vendedor: Marcos" : "Administrador";
        badgeRol.classList.remove("d-none");
      }
      if (btnNuevo) {
        btnNuevo.classList.toggle("d-none", esModoVendedor);
      }
      if (btnImportar14) {
        btnImportar14.classList.toggle("d-none", esModoVendedor);
      }

      seccionLogin.classList.add("d-none");
      seccionPanel.classList.remove("d-none");
      btnSalir.classList.remove("d-none");
      await cargarInventarioAdmin();
      await cargarVentasAdmin();
    } else {
      seccionLogin.classList.remove("d-none");
      seccionPanel.classList.add("d-none");
      btnSalir.classList.add("d-none");
    }
  });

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

  btnSalir.addEventListener("click", () => {
    auth.signOut();
  });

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
            etiqueta: "",
            stock: 1,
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
            etiqueta: "",
            stock: 1,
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

  document.getElementById("editImagenUrl").addEventListener("input", (e) => {
    const url = e.target.value.trim();
    if (url && !imagenComprimidaBase64) {
      document.getElementById("editPreviewImg").src = url;
    }
  });

  document.getElementById("formEditorPerfume").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btnGuardar = document.getElementById("btnGuardarPerfume");
    btnGuardar.disabled = true;

    const id = document.getElementById("editId").value;
    const genero = document.getElementById("editGenero").value;
    const urlManual = document.getElementById("editImagenUrl").value.trim();
    const imagenFinal = imagenComprimidaBase64 || urlManual;
    const stockVal = Math.max(0, parseInt(document.getElementById("editStock").value, 10) || 0);
    let estadoVal = document.getElementById("editEstado").value;

    // Sincronización automática entre stock y estado al guardar
    if (estadoVal !== "oculto") {
      if (stockVal === 0) estadoVal = "agotado";
      else if (estadoVal === "agotado" && stockVal > 0) estadoVal = "disponible";
    }

    const datos = {
      nombre: document.getElementById("editNombre").value.trim(),
      genero: genero,
      precio: document.getElementById("editPrecio").value.trim(),
      stock: stockVal,
      estado: estadoVal,
      etiqueta: document.getElementById("editEtiqueta").value,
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

  // Listeners modal de ventas
  document.getElementById("ventaVendedor").addEventListener("change", () => {
    sincronizarReglasPorVendedor();
    recalcularPreviewComision();
  });
  document.getElementById("ventaPrecioNum").addEventListener("input", recalcularPreviewComision);
  document.getElementById("ventaRegla").addEventListener("change", recalcularPreviewComision);

  const sincronizarPerfumeVenta = (e) => {
    const val = e.target.value.trim().toLowerCase();
    const enc = inventarioAdmin.find((p) => (p.nombre || "").toLowerCase() === val);
    if (enc) {
      document.getElementById("ventaPerfumeId").value = enc.id;
      if (esModoVendedor || !document.getElementById("ventaPrecioNum").value) {
        document.getElementById("ventaPrecioNum").value = parsearPrecioNumero(enc.precio);
        recalcularPreviewComision();
      }
    } else if (esModoVendedor) {
      document.getElementById("ventaPerfumeId").value = "";
      document.getElementById("ventaPrecioNum").value = "";
      recalcularPreviewComision();
    }
  };
  document.getElementById("ventaPerfumeNombre").addEventListener("change", sincronizarPerfumeVenta);
  document.getElementById("ventaPerfumeNombre").addEventListener("input", sincronizarPerfumeVenta);

  document.getElementById("formRegistrarVenta").addEventListener("submit", async (e) => {
    e.preventDefault();
    let perfumeId = document.getElementById("ventaPerfumeId").value;
    const perfumeNombre = document.getElementById("ventaPerfumeNombre").value.trim();
    let precioNum = Number(document.getElementById("ventaPrecioNum").value) || 0;
    const vendedor = esModoVendedor ? "Marcos" : document.getElementById("ventaVendedor").value;

    if (esModoVendedor) {
      const enc = inventarioAdmin.find((p) => p.id === perfumeId || (p.nombre || "").toLowerCase() === perfumeNombre.toLowerCase());
      if (!enc) {
        alert("Seleccioná un perfume válido del catálogo oficial para registrar la venta.");
        return;
      }
      perfumeId = enc.id;
      precioNum = parsearPrecioNumero(enc.precio);
      document.getElementById("ventaPrecioNum").value = precioNum;
      recalcularPreviewComision();
    }

    const calc = recalcularPreviewComision();
    const marcarAgotado = document.getElementById("ventaMarcarSinStock").checked;
    const comentario = (document.getElementById("ventaComentario")?.value || "").trim();

    try {
      await db.collection("ventas").add({
        perfumeId: perfumeId || null,
        perfumeNombre,
        precioNum,
        vendedor: calc.vendedor || vendedor || "Marcos",
        reglaCodigo: calc.reglaCodigo || "jona_20_30",
        reglaTexto: calc.reglaTexto || "",
        gananciaMarcosNum: calc.gananciaMarcosNum,
        recuperaDuenoNum: calc.recuperaDuenoNum,
        aporteConiJonaNum: calc.aporteConiJonaNum,
        aporteAdrianNum: calc.aporteAdrianNum,
        comisionNum: calc.gananciaMarcosNum,
        comentario,
        fecha: new Date().toLocaleDateString("es-AR"),
        fechaTexto: new Date().toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }),
        timestamp: Date.now()
      });

      if (marcarAgotado && perfumeId) {
        await db.collection("perfumes").doc(perfumeId).update({ estado: "agotado", stock: 0 });
        await cargarInventarioAdmin();
      }

      bootstrap.Modal.getOrCreateInstance(document.getElementById("modalRegistrarVenta")).hide();
      mostrarToast(`Venta registrada: ${perfumeNombre} (${vendedor})`);
      await cargarVentasAdmin();
    } catch (err) {
      alert("Error al registrar venta: " + err.message + "\n\nRecordá habilitar la colección /ventas en las Reglas de Firestore.");
    }
  });

  document.getElementById("adminBuscador").addEventListener("input", renderizarTablaAdmin);
  document.getElementById("adminFiltroGenero").addEventListener("change", renderizarTablaAdmin);
  document.getElementById("adminFiltroEstado").addEventListener("change", renderizarTablaAdmin);
});