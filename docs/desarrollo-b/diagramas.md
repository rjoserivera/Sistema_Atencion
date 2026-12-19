# Diagramas · Desarrollo B

Diagramas de estructura y flujo correspondientes a la etapa actual del panel administrativo (`/admin/panel`).

---

## 1. Arquitectura de componentes (3.B1 – 3.B4)

```mermaid
flowchart TD
    Page["src/app/admin/panel/page.tsx (Server Component)"] --> Client["AdminPanelClient ('use client')"]
    Client --> Header["AdminHeader"]
    Client --> Cards["DailySummaryCards"]
    Client --> Filters["AppointmentsFilters"]
    Client --> List["AppointmentsList (tabla md+ / tarjetas < md)"]
    Client --> Modals["CancelAppointmentModal / RescheduleAppointmentModal"]
    List --> Badge["CitaStatusBadge"]
    List --> Avisos["NotificationStatusList"]
    List --> Acciones["AppointmentActions"]
    Client --> Helpers["calcularResumenDelDia / filtrarCitasPanel / construirRangoUtcDesdeChile"]
    Helpers --> Mock["src/components/admin/mockData.ts"]
    Mock --> Types["src/types/index.ts"]
```

---

## 2. Flujo de cálculo del resumen diario (`America/Santiago`)

```mermaid
flowchart LR
    Citas["Lista CITAS_MOCK (UTC)"] --> Conv["obtenerFechaChileISO(inicio)"]
    Conv --> Match{"¿Fecha == FECHA_PANEL_MOCK?"}
    Match -- No --> Skip["Omitir del conteo del día"]
    Match -- Sí --> Sum["Sumar a total y al contador según estado"]
    Sum --> UI["DailySummaryCards"]
```

---

## 3. Estados de cita contemplados en el resumen

```mermaid
stateDiagram-v2
    [*] --> confirmada: Reserva creada
    confirmada --> atendida: Marcada por administrador
    confirmada --> cancelada: Cancelada por cliente o administrador
```
