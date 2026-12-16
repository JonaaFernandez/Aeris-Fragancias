const EMAIL_VENDEDOR_MARCOS = "marcos@aeris.com";
let esModoVendedor = false;
let usuarioActualEmail = "";

let inventarioAdmin = [];
let ventasAdmin = [];
let imagenComprimidaBase64 = "";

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
      const etiqHtml = p.etiqueta ? `<span class="badge text-bg-warning ms-1" style="font-size: 0.7rem;">${p.etiqueta}</span>` : "";

      return `
        <tr>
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
              <button class="btn btn-outline-danger" title="Eliminar permanentemente" onclick="eliminarPerfume('${p.id}', '${(p.nombre || "").replace(/'/g, "\'")}')">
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
    // Fallback si aún no existe índice o colección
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
    if (v.reglaCodigo === "jona_20_30") return acc + (Number(v.recuperaDuenoNum) || 0);
    return acc;
  }, 0);

  document.getElementById("statVentasTotal").textContent = formatearMonedaArs(totalFacturado);
  document.getElementById("statVentasMarcos").textContent = formatearMonedaArs(totalMarcos);
  document.getElementById("statVentasJona").textContent = formatearMonedaArs(totalJona);

  if (ventasAdmin.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4" style="color: var(--aeris-muted);">Aún no hay ventas registradas.</td></tr>`;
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
  if (esModoVendedor) { alert('No tenés permisos para eliminar ventas.'); return; }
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
  if (esModoVendedor) { alert('No tenés permisos para modificar precios.'); return; }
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
  if (esModoVendedor) { alert('No tenés permisos para eliminar perfumes.'); return; }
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
  if (esModoVendedor) { alert('No tenés permisos para editar el catálogo.'); return; }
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

function recalcularPreviewComision() {
  const precio = Number(document.getElementById("ventaPrecioNum").value) || 0;
  const regla = document.getElementById("ventaRegla").value;

  let gananciaMarcos = 0;
  let recuperaDueno = 0;
  let detalle = "";

  if (regla === "jona_20_30") {
    // 30% Marcos | 70% Jona/Constanza (50% recupero costo + 20% ganancia)
    gananciaMarcos = Math.round(precio * 0.30);
    const costo = Math.round(precio * 0.50);
    const ganJona = Math.round(precio * 0.20);
    recuperaDueno = costo + ganJona;
    detalle = `Desglose Jona/Constanza: ${formatearMonedaArs(costo)} (50% costo) + ${formatearMonedaArs(ganJona)} (20% ganancia)`;
  } else if (regla === "marcos_100") {
    // 100% Marcos
    gananciaMarcos = precio;
    recuperaDueno = 0;
    detalle = "100% de la venta queda para Marcos";
  } else {
    // adrian_50_50: 50% Marcos | 50% Adrián
    gananciaMarcos = Math.round(precio * 0.50);
    recuperaDueno = precio - gananciaMarcos;
    detalle = "50% ganancia para Marcos y 50% recupero para Adrián";
  }

  document.getElementById("ventaPreviewMarcos").textContent = formatearMonedaArs(gananciaMarcos);
  document.getElementById("ventaPreviewDueno").textContent = formatearMonedaArs(recuperaDueno);
  document.getElementById("ventaPreviewDetalle").textContent = detalle;
  return { gananciaMarcos, recuperaDueno };
}

function abrirModalVenta(perfumeId = "") {
  const modalEl = document.getElementById("modalRegistrarVenta");
  const precioInput = document.getElementById("ventaPrecioNum");
  const vendedorSelect = document.getElementById("ventaVendedor");
  const lockHint = document.getElementById("ventaPrecioLockHint");

  document.getElementById("ventaPerfumeId").value = perfumeId || "";
  document.getElementById("ventaMarcarSinStock").checked = false;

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
  }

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
      if (badgeRol) {
        badgeRol.textContent = esModoVendedor ? "Vendedor: Marcos" : "Administrador";
        badgeRol.classList.remove("d-none");
      }
      if (btnNuevo) {
        btnNuevo.classList.toggle("d-none", esModoVendedor);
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

    const datos = {
      nombre: document.getElementById("editNombre").value.trim(),
      genero: genero,
      precio: document.getElementById("editPrecio").value.trim(),
      estado: document.getElementById("editEstado").value,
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
    const reglaSelect = document.getElementById("ventaRegla");
    const reglaCodigo = reglaSelect.value;
    const reglaTexto = reglaSelect.options[reglaSelect.selectedIndex].text;
    const { gananciaMarcos, recuperaDueno } = recalcularPreviewComision();
    const marcarAgotado = document.getElementById("ventaMarcarSinStock").checked;

    const ahora = new Date();
    const fechaTexto = ahora.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });

    try {
      await db.collection("ventas").add({
        perfumeId,
        perfumeNombre,
        precioNum,
        vendedor,
        reglaCodigo,
        reglaTexto,
        gananciaMarcosNum: gananciaMarcos,
        recuperaDuenoNum: recuperaDueno,
        comisionNum: gananciaMarcos,
        fechaTexto,
        timestamp: Date.now()
      });

      if (marcarAgotado && perfumeId) {
        await db.collection("perfumes").doc(perfumeId).update({ estado: "agotado" });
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
