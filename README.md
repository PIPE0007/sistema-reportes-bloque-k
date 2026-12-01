# Sistema de Reportes y Seguimiento de Daños - Bloque K (Sala Libre · ITM)

Solución web interactiva y completa desarrollada para resolver el problema de demoras en la atención y falta de trazabilidad en las fallas de equipos e infraestructura de la **Sala Libre del Bloque K (Sede Fraternidad - ITM)**, enmarcada en el cumplimiento del **ODS 9 (Industria, Innovación e Infraestructura)**.

---

## 🚀 Cómo Ejecutar la Aplicación

No requiere instalaciones complejas ni servidores externos:
1. Haz doble clic en el archivo **`index.html`** para abrirlo en cualquier navegador (Google Chrome, Edge, Firefox, Brave).
2. ¡Listo! La aplicación funciona de inmediato tanto online como offline.

---

## 👥 Funcionalidades por Rol

La plataforma cuenta con un conmutador de roles en la barra superior para alternar instantáneamente entre los 3 actores clave del sistema:

### 1. 🎓 Vista Estudiante (Reporte & Trazabilidad Rápida)
* **Mapa Interactivo de la Sala Libre:** Representación visual de los 24 puestos de cómputo y el proyector.
  * 🟢 **Verde:** Equipo operativo. Al hacer clic se pre-selecciona en el formulario de reporte.
  * 🟡 **Amarillo:** Equipo en mantenimiento/diagnóstico. Al hacer clic muestra la orden activa.
  * 🔴 **Rojo:** Equipo con falla crítica pendiente.
* **Formulario de Notificación Técnica:**
  * Selección de ubicación (Sala Libre, Labs K-101/K-102, áreas comunes).
  * Tipo de falla estructurada (Hardware, Periféricos, Software, Conectividad, Infraestructura).
  * Nivel de severidad percibida (Baja, Media, Alta, Crítica).
  * Validación automática de reportes duplicados para no sobrecargar al equipo técnico.
  * Generación instantánea de **Ticket ID único** (ej. `BLK-2026-005`).
* **Rastreador de Ticket en Tiempo Real:**
  * Búsqueda por código de Ticket o número de PC.
  * *Timeline* dinámico de 3 fases: Reportado &rarr; En Diagnóstico &rarr; Solucionado y Verificado, con notas del técnico.

### 2. 🛠️ Vista Personal de Mantenimiento (Panel Técnico)
* **Tablero Kanban en Tiempo Real:**
  * Columna 1: **Pendientes** (Nuevas alertas emitidas por estudiantes).
  * Columna 2: **En Diagnóstico / Reparación** (Órdenes en curso).
  * Columna 3: **Solucionados / Verificados** (Equipos reparados y devueltos al servicio).
* **Modal de Gestión y Diagnóstico:**
  * Permite asignar el técnico responsable.
  * Cambiar de estado con un clic.
  * Registrar notas técnicas de la reparación (ej. *"Se sustituyó el cable HDMI"*), actualizando de inmediato el mapa de la sala.

### 3. 📊 Vista Coordinador del Bloque K (Dashboard & Analítica)
* **Indicadores Clave de Rendimiento (KPIs):**
  * Tasa de disponibilidad operativa de la sala (%).
  * Tiempo medio de atención y reparación (MTTR).
  * Total de incidencias acumuladas.
  * Tasa de resolución técnica efectiva.
* **Gráficos Estadísticos:**
  * Distribución de fallas por causas raíz (Ishikawa: Hardware, Periféricos, Red, etc.).
  * Estado general de los puestos de la infraestructura.
* **Auditoría e Historial:**
  * Tabla cronológica completa con todas las intervenciones registradas.
* **Herramientas de Exportación:**
  * Botón para **Exportar a CSV / Excel**.
  * Botón para **Imprimir Reporte Formal** optimizado para entrega o reuniones de coordinación.

---

## 💾 Persistencia de Datos
* Toda la información se guarda automáticamente en `localStorage` del navegador, por lo que puedes recargar la página, cerrar y abrir el navegador sin perder los reportes creados.
* Incluye un botón **"Demo Data"** en la barra superior para reiniciar los datos de prueba cuando sea necesario.
