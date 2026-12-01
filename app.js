/**
 * Sistema de Reportes y Seguimiento de Daños - Bloque K
 * Sede Fraternidad - ITM
 * Lógica de interfaz, persistencia y analítica en tiempo real.
 */

// ESTADO INICIAL / DATOS DEMO
const INITIAL_EQUIPMENT_COUNT = 24;

const DEFAULT_TICKETS = [
  {
    id: "BLK-2026-001",
    equipment: "PC-04",
    location: "Sala Libre - Bloque K",
    category: "Hardware / Pantalla",
    priority: "Alta",
    description: "La pantalla parpadea en color negro de forma intermitente y el teclado no enciende los LEDs.",
    studentName: "Carlos Restrepo",
    studentEmail: "c.restrepo@itm.edu.co",
    status: "PENDING", // PENDING | IN_PROGRESS | RESOLVED
    techName: "",
    techNotes: "",
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // hace 45 min
    updatedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString()
  },
  {
    id: "BLK-2026-002",
    equipment: "PC-12",
    location: "Sala Libre - Bloque K",
    category: "Software / Lentitud Extrema",
    priority: "Media",
    description: "El computador demora más de 15 minutos en iniciar y se congela al abrir el navegador web.",
    studentName: "Mariana Gómez",
    studentEmail: "m.gomez@itm.edu.co",
    status: "IN_PROGRESS",
    techName: "Ing. Carlos Mendoza",
    techNotes: "Se detectó alto consumo de disco en segundo plano. Realizando optimización de arranque y escaneo de malware.",
    createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
  },
  {
    id: "BLK-2026-003",
    equipment: "PC-19",
    location: "Sala Libre - Bloque K",
    category: "Periféricos (Mouse / Teclado)",
    priority: "Baja",
    description: "El botón derecho del mouse no responde y la rueda de scroll está trabada.",
    studentName: "Mateo Vélez",
    studentEmail: "m.velez@itm.edu.co",
    status: "RESOLVED",
    techName: "Ing. Sofía Ramírez",
    techNotes: "Mouse sustituido por unidad periférica nueva del almacén central. Equipo probado y 100% operativo.",
    createdAt: new Date(Date.now() - 360 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString()
  },
  {
    id: "BLK-2026-004",
    equipment: "PROY-01",
    location: "Sala Libre - Bloque K",
    category: "Infraestructura / Tomas / Clima",
    priority: "Alta",
    description: "El proyector muestra la proyección con tono violeta y pierde la señal HDMI cada 5 minutos.",
    studentName: "Docente Turno Mañana",
    studentEmail: "soporte.docentes@itm.edu.co",
    status: "IN_PROGRESS",
    techName: "Ing. Carlos Mendoza",
    techNotes: "Se reemplazó cable troncal HDMI en la mesa de control docente. Pendiente ajuste de enfoque.",
    createdAt: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 40 * 60 * 1000).toISOString()
  }
];

// GESTIÓN DE ALMACENAMIENTO (LOCALSTORAGE)
function getTickets() {
  const data = localStorage.getItem("blk_k_tickets");
  if (!data) {
    localStorage.setItem("blk_k_tickets", JSON.stringify(DEFAULT_TICKETS));
    return DEFAULT_TICKETS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return DEFAULT_TICKETS;
  }
}

function saveTickets(tickets) {
  localStorage.setItem("blk_k_tickets", JSON.stringify(tickets));
  updateGlobalStats();
  renderRoomGrid();
  renderTechBoard();
  renderCoordinatorDashboard();
}

function resetDataPrompt() {
  if (confirm("¿Deseas restablecer los datos del sistema a los valores de demostración iniciales?")) {
    localStorage.setItem("blk_k_tickets", JSON.stringify(DEFAULT_TICKETS));
    alert("Datos de demostración restablecidos correctamente.");
    initApp();
  }
}

// CAMBIO DE VISTAS (ESTUDIANTE / TÉCNICO / COORDINADOR)
function switchView(viewName) {
  // Quitar active de nav buttons
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.remove("active");
    btn.classList.add("text-slate-400");
  });

  // Ocultar vistas
  document.querySelectorAll(".view-content").forEach(view => {
    view.classList.remove("active");
  });

  // Activar selección
  const activeNav = document.getElementById(`nav-${viewName}`);
  const activeView = document.getElementById(`view-${viewName}`);
  if (activeNav && activeView) {
    activeNav.classList.add("active");
    activeNav.classList.remove("text-slate-400");
    activeView.classList.add("active");
  }

  // Refrescar componentes de la vista seleccionada
  if (viewName === "student") {
    renderRoomGrid();
  } else if (viewName === "tech") {
    renderTechBoard();
  } else if (viewName === "coord") {
    renderCoordinatorDashboard();
  }
}

// 1. MÓDULO ESTUDIANTE: MAPA INTERACTIVO DE SALA LIBRE
function renderRoomGrid() {
  const container = document.getElementById("room-grid");
  if (!container) return;

  const tickets = getTickets();
  container.innerHTML = "";

  for (let i = 1; i <= INITIAL_EQUIPMENT_COUNT; i++) {
    const pcId = `PC-${i < 10 ? "0" + i : i}`;
    
    // Buscar si tiene ticket activo
    const activeTicket = tickets.find(t => t.equipment.toUpperCase() === pcId.toUpperCase() && t.status !== "RESOLVED");

    let statusClass = "status-operational border-emerald-500/40 text-emerald-400";
    let statusDot = "bg-emerald-500";
    let statusText = "Operativo";

    if (activeTicket) {
      if (activeTicket.status === "PENDING") {
        statusClass = "status-damaged border-rose-500/50 text-rose-400";
        statusDot = "bg-rose-500 animate-pulse";
        statusText = "Dañado";
      } else if (activeTicket.status === "IN_PROGRESS") {
        statusClass = "status-in-repair border-amber-500/50 text-amber-400";
        statusDot = "bg-amber-500 animate-pulse";
        statusText = "En Reparación";
      }
    }

    const card = document.createElement("div");
    card.className = `equip-card p-3 rounded-xl border bg-slate-900/70 text-center flex flex-col items-center justify-between gap-2 ${statusClass}`;
    card.onclick = () => onEquipmentClick(pcId, activeTicket);

    card.innerHTML = `
      <div class="w-full flex items-center justify-between text-[10px]">
        <span class="font-mono font-bold text-slate-300">${pcId}</span>
        <span class="w-2 h-2 rounded-full ${statusDot}"></span>
      </div>
      <div class="my-1">
        <svg class="w-7 h-7 mx-auto opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
        </svg>
      </div>
      <span class="text-[10px] font-semibold">${statusText}</span>
    `;

    container.appendChild(card);
  }
}

function onEquipmentClick(pcId, activeTicket) {
  if (activeTicket) {
    // Si ya está reportado, cargar en el buscador para ver detalles
    document.getElementById("search-ticket-input").value = activeTicket.id;
    searchTicket();
    const trackerSec = document.getElementById("section-check-ticket");
    if (trackerSec) trackerSec.scrollIntoView({ behavior: "smooth" });
  } else {
    // Si está operativo, precargar en el formulario para reportar
    quickSelectEquip(pcId);
  }
}

function quickSelectEquip(equipId, equipLabel) {
  const equipInput = document.getElementById("rep-equipment");
  if (equipInput) {
    equipInput.value = equipId;
    equipInput.focus();
    const formSec = document.getElementById("section-report-form");
    if (formSec) formSec.scrollIntoView({ behavior: "smooth" });
  }
}

// 2. FORMULARIO DE NUEVO REPORTE
function handleNewReport(e) {
  e.preventDefault();

  const location = document.getElementById("rep-location").value;
  const equipment = document.getElementById("rep-equipment").value.trim().toUpperCase();
  const category = document.getElementById("rep-category").value;
  const priority = document.getElementById("rep-priority").value;
  const description = document.getElementById("rep-description").value.trim();
  const studentName = document.getElementById("rep-student-name").value.trim() || "Estudiante ITM";
  const studentEmail = document.getElementById("rep-student-email").value.trim() || "";

  if (!equipment || !description) {
    alert("Por favor completa los campos requeridos del equipo y la descripción.");
    return;
  }

  const tickets = getTickets();

  // Validación de Duplicados
  const existingActive = tickets.find(t => t.equipment.toUpperCase() === equipment && t.status !== "RESOLVED");
  if (existingActive) {
    const confirmDup = confirm(`⚠️ El equipo ${equipment} ya cuenta con un reporte activo (${existingActive.id}) en estado: ${existingActive.status}.\n\n¿Deseas registrar un nuevo reporte de todas formas?`);
    if (!confirmDup) {
      document.getElementById("search-ticket-input").value = existingActive.id;
      searchTicket();
      return;
    }
  }

  // Generar ID único incremental
  const nextNum = tickets.length + 1;
  const newId = `BLK-2026-${String(nextNum).padStart(3, "0")}`;

  const newTicket = {
    id: newId,
    equipment,
    location,
    category,
    priority,
    description,
    studentName,
    studentEmail,
    status: "PENDING",
    techName: "",
    techNotes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  tickets.unshift(newTicket);
  saveTickets(tickets);

  // Limpiar formulario
  document.getElementById("report-form").reset();

  // Mostrar Modal de Éxito
  showSuccessModal(newId);
}

function showSuccessModal(ticketId) {
  const modal = document.getElementById("modal-success-report");
  const idEl = document.getElementById("modal-success-ticket-id");
  if (modal && idEl) {
    idEl.innerText = ticketId;
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }
}

function closeSuccessModal() {
  const modal = document.getElementById("modal-success-report");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
}

function copySuccessTicket() {
  const idEl = document.getElementById("modal-success-ticket-id");
  const btnText = document.getElementById("copy-btn-text");
  if (idEl) {
    navigator.clipboard.writeText(idEl.innerText).then(() => {
      if (btnText) {
        btnText.innerText = "¡Copiado!";
        setTimeout(() => { btnText.innerText = "Copiar Código"; }, 2000);
      }
    }).catch(() => {
      alert("Código copiado: " + idEl.innerText);
    });
  }
}

// 3. RASTREADOR DE TICKETS (CONSULTA)
function quickSearch(id) {
  document.getElementById("search-ticket-input").value = id;
  searchTicket();
}

function searchTicket() {
  const query = document.getElementById("search-ticket-input").value.trim().toUpperCase();
  const resultContainer = document.getElementById("ticket-search-result");
  if (!resultContainer) return;

  if (!query) {
    resultContainer.classList.add("hidden");
    return;
  }

  const tickets = getTickets();
  const ticket = tickets.find(t => t.id.toUpperCase() === query || t.equipment.toUpperCase() === query);

  resultContainer.classList.remove("hidden");

  if (!ticket) {
    resultContainer.innerHTML = `
      <div class="p-4 rounded-xl bg-slate-900 border border-slate-700/60 text-center space-y-2">
        <svg class="w-8 h-8 text-slate-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        <p class="text-xs text-slate-300">No se encontró ningún reporte con el ID o equipo: <strong>${query}</strong></p>
        <p class="text-[11px] text-slate-500">Verifica el código o reporta la falla en el formulario de la izquierda.</p>
      </div>
    `;
    return;
  }

  // Generar timeline interactivo según estado
  const isPending = ticket.status === "PENDING";
  const isInProgress = ticket.status === "IN_PROGRESS";
  const isResolved = ticket.status === "RESOLVED";

  let statusBadge = `<span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30">🔴 Pendiente de Revisión</span>`;
  if (isInProgress) {
    statusBadge = `<span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30">🟡 En Diagnóstico / Mantenimiento</span>`;
  } else if (isResolved) {
    statusBadge = `<span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">🟢 Solucionado y Verificado</span>`;
  }

  resultContainer.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <span class="text-[11px] font-mono text-blue-400 font-bold">${ticket.id}</span>
          <h4 class="text-sm font-bold text-white">${ticket.equipment} &bull; ${ticket.location}</h4>
        </div>
        ${statusBadge}
      </div>

      <!-- TIMELINE VISUAL -->
      <div class="p-3.5 rounded-xl bg-slate-900 border border-slate-700/80 space-y-3">
        <div class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Trazabilidad en Tiempo Real</div>
        
        <div class="relative pl-6 space-y-4 text-xs border-l-2 border-slate-700 ml-2">
          <!-- Paso 1 -->
          <div class="relative">
            <span class="absolute -left-[31px] top-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-4 ring-slate-900"></span>
            <div class="font-bold text-slate-200">1. Reporte Emitido</div>
            <div class="text-[11px] text-slate-400">${formatDate(ticket.createdAt)} por ${ticket.studentName}</div>
          </div>

          <!-- Paso 2 -->
          <div class="relative">
            <span class="absolute -left-[31px] top-0.5 w-3.5 h-3.5 rounded-full ${isInProgress || isResolved ? 'bg-emerald-500' : 'bg-slate-700'} ring-4 ring-slate-900"></span>
            <div class="font-bold ${isInProgress || isResolved ? 'text-slate-200' : 'text-slate-500'}">2. Asignado a Soporte Técnico</div>
            <div class="text-[11px] text-slate-400">${ticket.techName ? ticket.techName : 'En cola de asignación de turno'}</div>
          </div>

          <!-- Paso 3 -->
          <div class="relative">
            <span class="absolute -left-[31px] top-0.5 w-3.5 h-3.5 rounded-full ${isResolved ? 'bg-emerald-500' : 'bg-slate-700'} ring-4 ring-slate-900"></span>
            <div class="font-bold ${isResolved ? 'text-slate-200' : 'text-slate-500'}">3. Solución y Cierre</div>
            <div class="text-[11px] text-slate-400">${isResolved ? formatDate(ticket.updatedAt) : 'Pendiente de confirmación final'}</div>
          </div>
        </div>
      </div>

      <!-- DETALLE DEL DAÑO -->
      <div class="text-xs space-y-1 text-slate-300 bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
        <div><strong class="text-slate-400">Categoría:</strong> ${ticket.category} (${ticket.priority})</div>
        <div><strong class="text-slate-400">Descripción:</strong> ${ticket.description}</div>
        ${ticket.techNotes ? `<div class="mt-2 pt-2 border-t border-slate-700 text-amber-300"><strong class="text-slate-400">Nota del Técnico:</strong> ${ticket.techNotes}</div>` : ''}
      </div>
    </div>
  `;
}

// 4. MÓDULO PERSONAL TÉCNICO (MANTENIMIENTO)
function renderTechBoard() {
  const filter = document.getElementById("tech-filter-status") ? document.getElementById("tech-filter-status").value : "ALL";
  const tickets = getTickets();

  const pendingCol = document.getElementById("col-pending-tickets");
  const progressCol = document.getElementById("col-progress-tickets");
  const resolvedCol = document.getElementById("col-resolved-tickets");

  if (!pendingCol || !progressCol || !resolvedCol) return;

  pendingCol.innerHTML = "";
  progressCol.innerHTML = "";
  resolvedCol.innerHTML = "";

  let countPending = 0;
  let countProgress = 0;
  let countResolved = 0;

  tickets.forEach(ticket => {
    if (ticket.status === "PENDING") countPending++;
    if (ticket.status === "IN_PROGRESS") countProgress++;
    if (ticket.status === "RESOLVED") countResolved++;

    // Filtro
    if (filter !== "ALL" && ticket.status !== filter) return;

    const card = createTechTicketCard(ticket);

    if (ticket.status === "PENDING") {
      pendingCol.appendChild(card);
    } else if (ticket.status === "IN_PROGRESS") {
      progressCol.appendChild(card);
    } else if (ticket.status === "RESOLVED") {
      resolvedCol.appendChild(card);
    }
  });

  // Actualizar badges de conteo
  document.getElementById("col-pending-count").innerText = countPending;
  document.getElementById("col-progress-count").innerText = countProgress;
  document.getElementById("col-resolved-count").innerText = countResolved;
  
  const techBadge = document.getElementById("badge-tech-count");
  if (techBadge) techBadge.innerText = countPending + countProgress;
}

function createTechTicketCard(ticket) {
  const card = document.createElement("div");
  card.className = "ticket-card p-3.5 rounded-xl bg-slate-900 border border-slate-700/80 space-y-2.5 shadow";

  let priorityClass = "bg-slate-800 text-slate-300";
  if (ticket.priority === "Alta" || ticket.priority === "Crítica") {
    priorityClass = "bg-rose-500/20 text-rose-300 border border-rose-500/30";
  } else if (ticket.priority === "Media") {
    priorityClass = "bg-amber-500/20 text-amber-300 border border-amber-500/30";
  }

  card.innerHTML = `
    <div class="flex items-center justify-between text-xs">
      <span class="font-mono font-bold text-blue-400">${ticket.id}</span>
      <span class="px-2 py-0.5 rounded text-[10px] font-bold ${priorityClass}">${ticket.priority}</span>
    </div>

    <div>
      <h4 class="font-bold text-sm text-white flex items-center justify-between">
        <span>${ticket.equipment}</span>
        <span class="text-[11px] font-normal text-slate-400">${timeAgo(ticket.createdAt)}</span>
      </h4>
      <p class="text-xs text-slate-400 mt-0.5">${ticket.location}</p>
    </div>

    <div class="text-xs text-slate-300 line-clamp-2 bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
      ${ticket.description}
    </div>

    ${ticket.techName ? `<div class="text-[11px] text-indigo-300 font-medium">Asignado: ${ticket.techName}</div>` : ''}

    <div class="pt-1 flex items-center justify-between border-t border-slate-800">
      <span class="text-[10px] text-slate-500">${ticket.category}</span>
      <button onclick="openTechModal('${ticket.id}')" class="px-3 py-1 rounded-lg bg-blue-600/30 hover:bg-blue-600 text-blue-300 hover:text-white text-xs font-semibold border border-blue-500/30 transition">
        Atender &rarr;
      </button>
    </div>
  `;

  return card;
}

// MODAL DE GESTIÓN TÉCNICA
let currentEditingTicketId = null;

function openTechModal(ticketId) {
  const tickets = getTickets();
  const ticket = tickets.find(t => t.id === ticketId);
  if (!ticket) return;

  currentEditingTicketId = ticketId;

  document.getElementById("modal-ticket-id").innerText = ticket.id;
  document.getElementById("modal-equipment-name").innerText = `${ticket.equipment} (${ticket.location})`;
  document.getElementById("modal-desc").innerText = ticket.description;
  document.getElementById("modal-status-select").value = ticket.status;
  document.getElementById("modal-tech-name").value = ticket.techName || "Ing. Soporte Bloque K";
  document.getElementById("modal-tech-notes").value = ticket.techNotes || "";

  const modal = document.getElementById("modal-tech-action");
  if (modal) {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }
}

function closeTechModal() {
  const modal = document.getElementById("modal-tech-action");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
  currentEditingTicketId = null;
}

function saveTechModalChanges() {
  if (!currentEditingTicketId) return;

  const tickets = getTickets();
  const index = tickets.findIndex(t => t.id === currentEditingTicketId);
  if (index === -1) return;

  const newStatus = document.getElementById("modal-status-select").value;
  const newTech = document.getElementById("modal-tech-name").value.trim();
  const newNotes = document.getElementById("modal-tech-notes").value.trim();

  tickets[index].status = newStatus;
  tickets[index].techName = newTech;
  tickets[index].techNotes = newNotes;
  tickets[index].updatedAt = new Date().toISOString();

  saveTickets(tickets);
  closeTechModal();
}

// 5. MÓDULO COORDINADOR (DASHBOARD & ANALÍTICA)
let chartCategoriesInstance = null;
let chartStatusInstance = null;

function renderCoordinatorDashboard() {
  const tickets = getTickets();
  
  // 1. KPIs
  const total = tickets.length;
  const resolved = tickets.filter(t => t.status === "RESOLVED").length;
  const activeUnresolved = total - resolved;

  // Equipos dañados actualmente
  const damagedEquipments = new Set(tickets.filter(t => t.status !== "RESOLVED").map(t => t.equipment.toUpperCase()));
  const operationalCount = Math.max(0, INITIAL_EQUIPMENT_COUNT - damagedEquipments.size);
  const availabilityRate = ((operationalCount / INITIAL_EQUIPMENT_COUNT) * 100).toFixed(1);
  const resolutionRate = total > 0 ? ((resolved / total) * 100).toFixed(0) : "0";

  document.getElementById("kpi-availability").innerText = `${availabilityRate}%`;
  document.getElementById("kpi-total-tickets").innerText = total;
  document.getElementById("kpi-resolution-rate").innerText = `${resolutionRate}%`;

  // 2. Tabla de Auditoría Histórica
  const historyTbody = document.getElementById("history-table-body");
  const historyBadge = document.getElementById("history-total-badge");
  if (historyBadge) historyBadge.innerText = `${total} Registros`;

  if (historyTbody) {
    historyTbody.innerHTML = "";
    tickets.forEach(ticket => {
      let statusBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-500/20 text-rose-300">Pendiente</span>`;
      if (ticket.status === "IN_PROGRESS") {
        statusBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-500/20 text-amber-300">En Reparación</span>`;
      } else if (ticket.status === "RESOLVED") {
        statusBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-500/20 text-emerald-300">Resuelto</span>`;
      }

      const row = document.createElement("tr");
      row.className = "hover:bg-slate-800/40 transition";
      row.innerHTML = `
        <td class="py-3 px-4 font-mono font-bold text-blue-400">${ticket.id}</td>
        <td class="py-3 px-4 font-semibold text-white">${ticket.equipment}</td>
        <td class="py-3 px-4 text-slate-300">${ticket.category}</td>
        <td class="py-3 px-4">${ticket.priority}</td>
        <td class="py-3 px-4 text-slate-400">${ticket.studentName}</td>
        <td class="py-3 px-4 text-slate-400">${formatDate(ticket.createdAt)}</td>
        <td class="py-3 px-4">${statusBadge}</td>
        <td class="py-3 px-4 text-right">
          <button onclick="openTechModal('${ticket.id}')" class="text-blue-400 hover:text-blue-300 font-semibold underline">Gestionar</button>
        </td>
      `;
      historyTbody.appendChild(row);
    });
  }

  // 3. Gráficos con Chart.js
  renderCharts(tickets, operationalCount, damagedEquipments.size);
}

function renderCharts(tickets, operationalCount, damagedCount) {
  const catContainer = document.getElementById("chart-categories") ? document.getElementById("chart-categories").parentElement : null;
  const statusContainer = document.getElementById("chart-status") ? document.getElementById("chart-status").parentElement : null;

  // Mapa de categorías
  const categoriesMap = {};
  tickets.forEach(t => {
    const cat = t.category.split("/")[0].trim();
    categoriesMap[cat] = (categoriesMap[cat] || 0) + 1;
  });

  const catLabels = Object.keys(categoriesMap);
  const catData = Object.values(categoriesMap);

  // Fallback si Chart.js no se cargó por falta de red
  if (typeof Chart === "undefined") {
    if (catContainer) {
      catContainer.innerHTML = `
        <div class="w-full space-y-2 py-2">
          ${catLabels.map((lbl, idx) => `
            <div>
              <div class="flex justify-between text-xs text-slate-300 mb-1">
                <span>${lbl}</span>
                <span class="font-bold text-blue-400">${catData[idx]} reportes</span>
              </div>
              <div class="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-700/60">
                <div class="bg-blue-500 h-2 rounded-full" style="width: ${(catData[idx] / tickets.length) * 100}%"></div>
              </div>
            </div>
          `).join("")}
        </div>
      `;
    }

    if (statusContainer) {
      const inRepairCount = tickets.filter(t => t.status === "IN_PROGRESS").length;
      const pendingCount = tickets.filter(t => t.status === "PENDING").length;
      statusContainer.innerHTML = `
        <div class="w-full space-y-3 py-2">
          <div>
            <div class="flex justify-between text-xs text-emerald-300 mb-1"><span>Equipos Operativos</span><span class="font-bold">${operationalCount}</span></div>
            <div class="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden"><div class="bg-emerald-500 h-2.5 rounded-full" style="width: ${(operationalCount / INITIAL_EQUIPMENT_COUNT) * 100}%"></div></div>
          </div>
          <div>
            <div class="flex justify-between text-xs text-amber-300 mb-1"><span>En Reparación</span><span class="font-bold">${inRepairCount}</span></div>
            <div class="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden"><div class="bg-amber-500 h-2.5 rounded-full" style="width: ${(inRepairCount / INITIAL_EQUIPMENT_COUNT) * 100}%"></div></div>
          </div>
          <div>
            <div class="flex justify-between text-xs text-rose-300 mb-1"><span>Falla Pendiente</span><span class="font-bold">${pendingCount}</span></div>
            <div class="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden"><div class="bg-rose-500 h-2.5 rounded-full" style="width: ${(pendingCount / INITIAL_EQUIPMENT_COUNT) * 100}%"></div></div>
          </div>
        </div>
      `;
    }
    return;
  }

  const ctxCategories = document.getElementById("chart-categories");
  if (ctxCategories) {
    if (chartCategoriesInstance) chartCategoriesInstance.destroy();
    chartCategoriesInstance = new Chart(ctxCategories, {
      type: "doughnut",
      data: {
        labels: catLabels.length ? catLabels : ["Sin datos"],
        datasets: [{
          data: catData.length ? catData : [1],
          backgroundColor: [
            "#3b82f6", // azul
            "#f59e0b", // ámbar
            "#ef4444", // rojo
            "#10b981", // verde
            "#8b5cf6", // violeta
            "#64748b"  // pizarra
          ],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom", labels: { color: "#94a3b8", font: { size: 11 } } }
        }
      }
    });
  }

  // Gráfico 2: Estado de la Infraestructura
  const inRepairCount = tickets.filter(t => t.status === "IN_PROGRESS").length;
  const pendingCount = tickets.filter(t => t.status === "PENDING").length;

  const ctxStatus = document.getElementById("chart-status");
  if (ctxStatus) {
    if (chartStatusInstance) chartStatusInstance.destroy();
    chartStatusInstance = new Chart(ctxStatus, {
      type: "bar",
      data: {
        labels: ["Operativos", "En Reparación", "Pendientes / Falla"],
        datasets: [{
          label: "Cantidad de Equipos",
          data: [operationalCount, inRepairCount, pendingCount],
          backgroundColor: ["#10b981", "#f59e0b", "#ef4444"],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, ticks: { color: "#94a3b8", stepSize: 2 } },
          x: { ticks: { color: "#94a3b8" } }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }
}

// 6. EXPORTAR REPORTE A CSV
function exportToCSV() {
  const tickets = getTickets();
  let csv = "ID,Equipo,Ubicacion,Categoria,Prioridad,Estado,ReportadoPor,Correo,FechaCreacion,Tecnico,NotasSolucion\n";

  tickets.forEach(t => {
    const row = [
      t.id,
      `"${t.equipment}"`,
      `"${t.location}"`,
      `"${t.category}"`,
      t.priority,
      t.status,
      `"${t.studentName}"`,
      `"${t.studentEmail}"`,
      `"${formatDate(t.createdAt)}"`,
      `"${t.techName}"`,
      `"${(t.techNotes || '').replace(/"/g, '""')}"`
    ];
    csv += row.join(",") + "\n";
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `Reporte_Bloque_K_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// 7. UTILIDADES
function updateGlobalStats() {
  const tickets = getTickets();
  const damaged = new Set(tickets.filter(t => t.status !== "RESOLVED").map(t => t.equipment.toUpperCase()));
  const op = Math.max(0, INITIAL_EQUIPMENT_COUNT - damaged.size);
  
  const textEl = document.getElementById("quick-status-text");
  if (textEl) {
    textEl.innerText = `${op} de ${INITIAL_EQUIPMENT_COUNT} equipos operativos`;
  }
}

function formatDate(isoStr) {
  if (!isoStr) return "";
  const d = new Date(isoStr);
  return d.toLocaleString("es-CO", { 
    day: "2-digit", 
    month: "short", 
    year: "numeric", 
    hour: "2-digit", 
    minute: "2-digit" 
  });
}

function timeAgo(isoStr) {
  if (!isoStr) return "";
  const diffMs = Date.now() - new Date(isoStr).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Hace un momento";
  if (diffMins < 60) return `Hace ${diffMins} min`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `Hace ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  return `Hace ${diffDays} d`;
}

// Reloj en tiempo real
function startLiveClock() {
  const clockEl = document.getElementById("live-clock");
  if (!clockEl) return;
  const update = () => {
    const now = new Date();
    clockEl.innerText = now.toLocaleTimeString("es-CO");
  };
  update();
  setInterval(update, 1000);
}

// INICIALIZACIÓN
function initApp() {
  updateGlobalStats();
  renderRoomGrid();
  renderTechBoard();
  renderCoordinatorDashboard();
  startLiveClock();
}

window.addEventListener("DOMContentLoaded", initApp);
