# Mockups · Desarrollo B (M06 · Panel de citas)

Detalle visual de la pantalla **M06** tomando como base [07 · Mockups](../07-mockups.md) y adaptándolo al diseño responsivo (*mobile-first*, **RNF01**).

---

## 1. Estructura implementada (3.B1 – 3.B4)

### Vista computador (`>= 768px`, tabla)

```text
┌───────────────────────────────────────────────────────────────────────────────────┐
│ ADMINISTRACIÓN · AGENDA                                                           │
│ Panel de citas  [America/Santiago]                     [● En vivo]    [ Salir ]   │
│ Miércoles 16 de diciembre, 2026                                                   │
├───────────────────────────────────────────────────────────────────────────────────┤
│ ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌─────────────────────────┐ │
│ │ Citas de hoy  │ │ Confirmadas   │ │ Atendidas     │ │ Canceladas              │ │
│ │ 5             │ │ 3             │ │ 1             │ │ 1                       │ │
│ └───────────────┘ └───────────────┘ └───────────────┘ └─────────────────────────┘ │
│                                                                                   │
│ ┌───────────────────────────────────────────────────────────────────────────────┐ │
│ │ Fecha [Hoy (16 dic)▾]  Estado [Todos los estados▾]  Buscar [_______________]  │ │
│ │ Mostrando 5 resultados                                        Limpiar filtros │ │
│ └───────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                   │
│ ┌───────────────────────────────────────────────────────────────────────────────┐ │
│ │ Agenda · Miércoles 16 de diciembre, 2026                             [5 citas]│ │
│ ├───────────┬────────────┬────────────┬───────────┬──────────────┬──────────────┤ │
│ │ Hora      │ Cliente    │ Teléfono   │ Estado    │ Avisos       │ Acciones     │ │
│ ├───────────┼────────────┼────────────┼───────────┼──────────────┼──────────────┤ │
│ │ 09:00-9:30│ Camila R.  │ +56 9 812… │ ● Atendida│ ✓Correo ✓24h │ Atención ok  │ │
│ │ 10:00-10:3│ Ana Pérez  │ +56 9 945… │ ● Confirm.│ ✓24h ⏳2h    │ [Atend][Reag]│ │
│ │ 10:30-11:0│ Luis Soto  │ +56 9 723… │ ● Confirm.│ ✓Cor ✕2h err │ [Atend][Canc]│ │
│ └───────────┴────────────┴────────────┴───────────┴──────────────┴──────────────┘ │
└───────────────────────────────────────────────────────────────────────────────────┘
```

### Vista celular (`< 768px`, tarjetas)

```text
┌───────────────────────────────────┐
│ ADMINISTRACIÓN · AGENDA           │
│ Panel de citas [America/Santiago] │
│ Miércoles 16 de diciembre, 2026   │
│ [● En vivo]             [ Salir ] │
├───────────────────────────────────┤
│ ┌───────────────┐ ┌─────────────┐ │
│ │ Citas de hoy  │ │ Confirmadas │ │
│ │ 5             │ │ 3           │ │
│ └───────────────┘ └─────────────┘ │
│ ┌───────────────┐ ┌─────────────┐ │
│ │ Atendidas     │ │ Canceladas  │ │
│ │ 1             │ │ 1           │ │
│ └───────────────┘ └─────────────┘ │
│                                   │
│ ┌───────────────────────────────┐ │
│ │ Fecha [Hoy (16 dic) ▾]        │ │
│ │ Estado [Todos los estados ▾]  │ │
│ │ Buscar [Nombre o teléfono...] │ │
│ │ Mostrando 5 resultados        │ │
│ └───────────────────────────────┘ │
│                                   │
│ ┌───────────────────────────────┐ │
│ │ Agenda · Miércoles…  [5 citas]│ │
│ ├───────────────────────────────┤ │
│ │ 10:00 – 10:30   [● Confirmada]│ │
│ │ 16 dic                        │ │
│ │ Ana Pérez                     │ │
│ │ ana.perez@ejemplo.cl          │ │
│ │ Teléfono       +56 9 9456…    │ │
│ │ Avisos: [✓Correo] [⏳2h]      │ │
│ │ [Marcar atendida][Reag][Canc] │ │
│ └───────────────────────────────┘ │
└───────────────────────────────────┘
```

---

## 2. Estados visuales definidos

| Elemento | Estado | Representación visual |
|---|---|---|
| Conexión Realtime (`AdminHeader`) | `enVivo = true` | Pastilla verde con punto indicador (`En vivo`) |
| Conexión Realtime (`AdminHeader`) | `enVivo = false` | Pastilla neutra (`Sin conexión`) |
| Botón `Salir` (`AdminHeader`) | Sin handler en Nivel 3 | Botón deshabilitado con tooltip informativo hasta Nivel 5 |
| Tarjeta resumen (`DailySummaryCards`) | Activa vs. inactiva (`aria-pressed`) | Cada tarjeta actúa como botón de filtro rápido sincronizado con el selector **Estado**; la activa se resalta con anillo de su color (`zinc`, `emerald`, `sky`, `rose`) y un segundo clic vuelve a mostrar todas |
| Insignia de cita (`CitaStatusBadge`) | `confirmada` | Pastilla verde (`emerald`) con texto `Confirmada` |
| Insignia de cita (`CitaStatusBadge`) | `atendida` | Pastilla azul (`sky`) con texto `Atendida` |
| Insignia de cita (`CitaStatusBadge`) | `cancelada` | Pastilla roja (`rose`) con texto `Cancelada` |
| Aviso (`NotificationStatusList`) | `enviado` / `pendiente` / `fallido` | Pastilla verde (`✓`), ámbar (`⏳`) o roja (`✕`) con mensaje de `detalle_error` visible si falla |
| Aviso (`NotificationStatusList`) | `acepta_avisos = false` | Etiqueta neutra *Sin consentimiento de avisos* |
| Acciones (`AppointmentActions`) | `confirmada` vs `atendida` / `cancelada` | Botones visibles solo si está `confirmada`; texto informativo si ya finalizó o fue liberada |
| Listado vacío (`AppointmentsList`) | `citas.length === 0` | Mensaje centrado configurable mediante `mensajeVacio` |
