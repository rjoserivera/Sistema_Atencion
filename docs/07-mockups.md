# 07 · Mockups

Bocetos de baja fidelidad. Cada integrante los pasa a Figma, papel u otra herramienta para la funcionalidad que le toca.

## 1. Mapa de pantallas

```mermaid
flowchart LR
    M01[M01 Elegir fecha y hora] --> M02[M02 Tus datos]
    M02 --> M03[M03 Confirmación]
    M03 -.enlace del correo.-> M04[M04 Gestionar mi cita]
    M05[M05 Login admin] --> M06[M06 Panel de citas]
```

## 2. Pantallas del cliente

### M01 · Elegir fecha y hora

```text
┌──────────────────────────────────────┐
│  📅 Reserva tu cita                  │
├──────────────────────────────────────┤
│  1. Elige una fecha                  │
│  ┌────────────────────────────────┐  │
│  │ ◀   Diciembre 2026         ▶  │  │
│  │ L  M  M  J  V  S  D            │  │
│  │ 14 15 16 17 18 19 20           │  │
│  └────────────────────────────────┘  │
│                                      │
│  2. Elige una hora                   │
│  [09:00] [09:30] [10:00] [10:30]     │
│  [11:00] [11:30] (12:00 ocupada)     │
│                                      │
│              [ Continuar ]           │
└──────────────────────────────────────┘
```

### M02 · Tus datos

```text
┌──────────────────────────────────────┐
│  ◀ Volver        Paso 2 de 3         │
├──────────────────────────────────────┤
│  Resumen: Lunes 14 dic · 10:00       │
│                                      │
│  Nombre     [____________________]   │
│  Teléfono   [+56 9 _____________]    │
│  Correo     [____________________]   │
│                                      │
│  ☐ Acepto recibir avisos por         │
│    WhatsApp y correo                 │
│                                      │
│           [ Confirmar cita ]         │
└──────────────────────────────────────┘
```

### M03 · Confirmación

```text
┌──────────────────────────────────────┐
│          ✅ ¡Cita confirmada!        │
├──────────────────────────────────────┤
│  Lunes 14 de diciembre · 10:00       │
│  Te enviamos un correo con el        │
│  detalle y un enlace para cambiarla. │
│                                      │
│  Recibirás recordatorios por         │
│  WhatsApp 24 h y 2 h antes.          │
│                                      │
│           [ Volver al inicio ]       │
└──────────────────────────────────────┘
```

### M04 · Gestionar mi cita

```text
┌──────────────────────────────────────┐
│  Tu cita                             │
├──────────────────────────────────────┤
│  Lunes 14 dic · 10:00                │
│  Estado: Confirmada                  │
│                                      │
│  [ Reagendar ]   [ Cancelar cita ]   │
└──────────────────────────────────────┘
```

## 3. Pantallas del administrador

### M05 · Inicio de sesión

```text
┌──────────────────────────────────────┐
│  🔐 Panel de administración          │
├──────────────────────────────────────┤
│  Correo      [____________________]  │
│  Contraseña  [____________________]  │
│                                      │
│            [ Ingresar ]              │
└──────────────────────────────────────┘
```

### M06 · Panel de citas

```text
┌─────────────────────────────────────────────────────────┐
│ 📅 Citas                       🟢 En vivo     [Salir]   │
├─────────────────────────────────────────────────────────┤
│ Filtro: [Hoy ▾]  [Estado ▾]  [Buscar cliente...]        │
├────────┬──────────────┬─────────────┬────────┬──────────┤
│ Hora   │ Cliente      │ Teléfono    │ Estado │ Acciones │
├────────┼──────────────┼─────────────┼────────┼──────────┤
│ 10:00  │ Ana Pérez    │ +56 9 …     │ ✅     │ ✏️  ❌   │
│ 10:30  │ Luis Soto    │ +56 9 …     │ ✅     │ ✏️  ❌   │
│ 11:00  │ —            │ —           │ libre  │          │
├────────┴──────────────┴─────────────┴────────┴──────────┤
│ Avisos: 24 h ✔ enviado · 2 h ⏳ pendiente               │
└─────────────────────────────────────────────────────────┘
```

## 4. Lineamientos de diseño (a acordar)

| Aspecto | Propuesta |
|---|---|
| Colores | Un color principal, uno de apoyo y neutros |
| Tipografía | Una sola familia |
| Botones | Un estilo principal y uno secundario |
| Mensajes | Éxito en verde, error en rojo |
| Celular | Se diseña primero para pantalla pequeña |
| Accesibilidad | Contraste suficiente y campos con etiqueta |
