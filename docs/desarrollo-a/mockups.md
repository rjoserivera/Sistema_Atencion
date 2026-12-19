# Desarrollo A · Mockups

Bocetos de las pantallas **M01**, **M02** y **M03** tal como quedaron construidas en la Etapa 1, incluidas las mejoras de usabilidad. Parten de [07 · Mockups](../07-mockups.md) y agregan la versión de computador y los estados de cada pantalla.

> Para verlas funcionando: `npm run dev` y abrir `http://localhost:3000/reservar`.

## 1. Mapa del flujo

```mermaid
flowchart LR
    M01["M01 Elegir fecha y hora<br/>/reservar"] -->|Continuar| M02["M02 Tus datos<br/>?paso=2"]
    M02 -->|◀ Volver · Cambiar · Atrás del navegador| M01
    M02 -->|Confirmar cita| M03["M03 Confirmación<br/>?paso=3"]
    M03 -->|Atrás del navegador: reserva nueva| M01
    M03 -->|Volver al inicio| P[Portada /]
```

## 2. Reglas de diseño responsive

| Elemento | Celular (< 640 px) | Tablet (640 a 1023 px) | Computador (≥ 1024 px) |
|---|---|---|---|
| Ancho del contenido | Pantalla completa (máximo 448 px), márgenes de 16 px | Máximo 672 px | Máximo 1024 px |
| M01 calendario y horas | Una columna, uno debajo del otro | Una columna | Dos columnas lado a lado |
| Grilla de horas | 3 por fila | 4 por fila | 3 por fila (4 en pantallas ≥ 1280 px) |
| Barra Continuar (M01) | Fija abajo, botón a todo el ancho | Recuadro al final, botón a la derecha | Recuadro al final, botón a la derecha |
| Atajo "Próxima hora" (M01) | Texto arriba, botón abajo | Texto y botón en una fila | Texto y botón en una fila |
| M02 y M03 | Ancho completo | Centradas, máximo 576 px | Centradas, máximo 576 px |
| Botones de calendario (M03) | Uno debajo del otro | Dos lado a lado | Dos lado a lado |
| Botones principales | Todo el ancho, 48 px de alto | Ancho automático | Ancho automático |

Otras reglas:

- Los botones de días y horas miden al menos 44 px para tocarlos con el dedo.
- Los campos usan letra de 16 px para que el celular no haga zoom al escribir.
- Hay modo claro y oscuro según la configuración del dispositivo.
- El desplazamiento suave al cambiar de paso se desactiva si el sistema pide reducir el movimiento.

---

## 3. M01 · Elegir fecha y hora

### 3.1 Celular

```text
┌─────────────────────────────────┐
│ 📅 Reserva tu cita              │
│                     Paso 1 de 3 │
│ ┌─────────────────────────────┐ │
│ │ Próxima hora disponible:    │ │
│ │ Lunes 14 dic · 09:00        │ │
│ │ ┌─────────────────────────┐ │ │
│ │ │    Elegir esta hora     │ │ │
│ │ └─────────────────────────┘ │ │
│ └─────────────────────────────┘ │
│                                 │
│ 1. Elige una fecha              │
│ ┌─────────────────────────────┐ │
│ │ ◀     Diciembre 2026     ▶  │ │
│ │  L   M   M   J   V   S   D  │ │
│ │  ·   1   2   3   4   5   6  │ │
│ │  7   8   9  10  11  12 (13) │ │
│ │ 14 [15] 16  17  18  19  20  │ │
│ │ 21  22  23  24 ~25~ 26  27  │ │
│ │ 28  29  30  31              │ │
│ └─────────────────────────────┘ │
│ Citas de 30 minutos. Atendemos  │
│ de lunes a viernes. Horario de  │
│ Chile continental.              │
│                                 │
│ 2. Elige una hora               │
│ Martes 15 de diciembre de 2026  │
│ MAÑANA                 5 libres │
│ ┌───────┐ ┌───────┐ ┌───────┐   │
│ │ 09:00 │ │▓09:30▓│ │~10:00~│   │
│ └───────┘ └───────┘ └───────┘   │
│   …                             │
│ TARDE                 10 libres │
│ ┌───────┐ ┌───────┐ ┌───────┐   │
│ │ 12:00 │ │ 12:30 │ │ 13:00 │   │
│ └───────┘ └───────┘ └───────┘   │
│   …                             │
│ □ Disponible ▓ Seleccionada     │
│ ~ Ocupada                       │
├─────────────────────────────────┤  ← barra fija abajo
│ Tu hora: Martes 15 dic ·        │
│ 09:30 a 10:00                   │
│ ┌─────────────────────────────┐ │
│ │          Continuar          │ │
│ └─────────────────────────────┘ │
└─────────────────────────────────┘
```

Convenciones: `(13)` hoy · `[15]` día elegido · `~25~` día o bloque no disponible · `▓09:30▓` hora elegida.

### 3.2 Computador

```text
┌───────────────────────────────────────────────────────────────────────┐
│ 📅 Reserva tu cita                                         Paso 1 de 3│
│ ┌───────────────────────────────────────────────────────────────────┐ │
│ │ Próxima hora disponible: Lunes 14 dic · 09:00 (Elegir esta hora)  │ │
│ └───────────────────────────────────────────────────────────────────┘ │
│ 1. Elige una fecha                    2. Elige una hora               │
│ ┌──────────────────────────────┐      Martes 15 de diciembre de 2026  │
│ │ ◀       Diciembre 2026     ▶ │      MAÑANA                5 libres  │
│ │  L   M   M   J   V   S   D   │      [09:00] [▓09:30▓] [~10:00~]     │
│ │  ·   1   2   3   4   5   6   │      [10:30] [11:00]   [11:30]       │
│ │  7   8   9  10  11  12 (13)  │      TARDE                10 libres  │
│ │ 14 [15] 16  17  18  19  20   │      [12:00] [12:30]   [13:00]       │
│ │ 21  22  23  24 ~25~ 26  27   │      [13:30] [14:00]   [14:30]  …    │
│ │ 28  29  30  31               │      □ Disponible ▓ Seleccionada     │
│ └──────────────────────────────┘      ~ Ocupada                       │
│ Citas de 30 minutos. Atendemos de lunes a viernes.                    │
│ ┌───────────────────────────────────────────────────────────────────┐ │
│ │ Tu hora: Martes 15 dic · 09:30 a 10:00             ( Continuar )  │ │
│ └───────────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────────┘
```

### 3.3 Estados de M01

| Estado | Qué se ve |
|---|---|
| Cargando | Siluetas grises del calendario y de las horas mientras la página se activa en el navegador |
| Sin fecha elegida | En la sección de horas: "Primero elige una fecha en el calendario." · Continuar deshabilitado |
| Día sin horas libres | El día aparece deshabilitado en el calendario, igual que fines de semana, feriados y días pasados |
| Fecha sin horas (hoy) | "No quedan horas para este día. Prueba con otra fecha." (por ejemplo, hoy después de las 15:30, por la anticipación mínima de 2 h) |
| Grupo sin horas libres | El título del grupo dice "Sin horas libres" |
| Fecha elegida, sin hora | Grilla visible · barra: "Elige fecha y hora para continuar." · Continuar deshabilitado |
| Fecha y hora elegidas | Barra con el resumen y el rango de la cita · Continuar activo |
| Se eligió la próxima hora disponible | El atajo desaparece y el calendario salta al mes de esa fecha |
| Toca de nuevo el día elegido | No cambia nada: se mantienen la fecha y la hora |
| Toca otro día | Se borra la hora, porque las horas libres cambian según el día |
| Mes actual | Flecha ◀ deshabilitada |

### 3.4 Teclado en el calendario

| Tecla | Acción |
|---|---|
| Tab | Entra al calendario en el día activo (elegido, o hoy) y sale de él |
| ← → | Día anterior o siguiente |
| ↑ ↓ | Mismo día de la semana anterior o siguiente |
| Inicio / Fin | Lunes o domingo de la semana |
| Re Pág / Av Pág | Mismo día del mes anterior o siguiente |
| Enter o Espacio | Elige el día (si está disponible) |

Si el movimiento cruza de mes, el calendario cambia de mes solo. No se puede ir a días anteriores a hoy.

---

## 4. M02 · Tus datos

### 4.1 Celular

```text
┌─────────────────────────────────┐
│ 📅 Reserva tu cita              │
│ ◀ Volver            Paso 2 de 3 │
│                                 │
│ ┌─────────────────────────────┐ │
│ │ Resumen: Martes 15 dic ·    │ │
│ │ 09:30 a 10:00      Cambiar  │ │
│ └─────────────────────────────┘ │
│                                 │
│ Tus datos                       │
│                                 │
│ Nombre                          │
│ ┌─────────────────────────────┐ │
│ │ Ej: Camila Pérez            │ │
│ └─────────────────────────────┘ │
│ Teléfono celular                │
│ ┌──────┬──────────────────────┐ │
│ │+56 9 │ 1234 5678            │ │
│ └──────┴──────────────────────┘ │
│ Lo usamos para enviarte los     │
│ recordatorios por WhatsApp.     │
│ Correo                          │
│ ┌─────────────────────────────┐ │
│ │ camila@gmial.con            │ │
│ └─────────────────────────────┘ │
│ ¿Quisiste decir                 │
│ camila@gmail.com? Sí, corregir  │
│ ┌─────────────────────────────┐ │
│ │ ☐ Acepto recibir avisos por │ │
│ │   WhatsApp y correo sobre   │ │
│ │   mi cita.                  │ │
│ │   Usamos tus datos solo para│ │
│ │   gestionar tu cita, según  │ │
│ │   la Ley 21.719…            │ │
│ └─────────────────────────────┘ │
│ ┌─────────────────────────────┐ │
│ │        Confirmar cita       │ │
│ └─────────────────────────────┘ │
└─────────────────────────────────┘
```

En computador el formulario es el mismo, centrado con un ancho máximo de 576 px, y el botón **Confirmar cita** va alineado a la derecha.

### 4.2 Estados de M02

| Estado | Qué se ve |
|---|---|
| Inicial | Campos vacíos (o con lo escrito antes, si se volvió desde M01) |
| Sale de un campo con error | Borde rojo y mensaje bajo ese campo. Los demás campos no muestran error todavía |
| Pulsa Confirmar con errores | Se muestran los errores de todos los campos y el foco va al primero |
| Escribe la `@` en el correo | Lista de dominios comunes bajo el campo, filtrada por lo que va después de la `@` (ver 4.4) |
| Correo con posible error de tipeo | Sugerencia "¿Quisiste decir …?" con botón **Sí, corregir**. No bloquea el envío |
| Enviando | Campos deshabilitados y botón "Confirmando…" |

### 4.3 Mensajes de error

| Campo | Condición | Mensaje |
|---|---|---|
| Nombre | Vacío | Escribe tu nombre. |
| Nombre | Menos de 2 caracteres | El nombre es muy corto. |
| Teléfono | Vacío | Escribe tu número de celular. |
| Teléfono | Distinto de 8 dígitos | Deben ser 8 dígitos después de +56 9. |
| Correo | Vacío | Escribe tu correo. |
| Correo | Sin formato `algo@dominio.ext` | Revisa el formato del correo. |

El teléfono solo acepta números: las letras y símbolos se descartan al escribir y se muestra como `1234 5678`.

La sugerencia de correo compara el dominio con gmail.com, hotmail.com, outlook.com, icloud.com, yahoo.com, live.cl, hotmail.cl, outlook.cl, live.com y yahoo.es, y aparece si difiere en 1 o 2 letras (por ejemplo `gmial.con`, `hotmial.com`, `outlok.com`). No se muestra mientras la lista de dominios está abierta.

### 4.4 Lista de dominios del correo

Aparece al escribir la `@` y ayuda a no equivocarse en el dominio.

```
│ Correo                          │
│ ┌─────────────────────────────┐ │
│ │ camila@ho                   │ │
│ └─────────────────────────────┘ │
│ ┌─────────────────────────────┐ │
│ │ camila@hotmail.com          │ │ ← tocar, clic o Enter
│ │ camila@hotmail.cl           │ │
│ └─────────────────────────────┘ │
```

- Usa los mismos 10 dominios de la sugerencia, en ese orden (de más a menos usados), y muestra como máximo 6.
- Se filtra con lo que va después de la `@`: `camila@ho` deja solo hotmail.com y hotmail.cl.
- Desaparece si lo escrito no calza con ningún dominio (por ejemplo `@uc.cl` o un correo de empresa), si el dominio ya está completo o al salir del campo. No obliga a elegir nada.
- Cada opción mide al menos 44 px de alto para tocarla con el dedo.

| Tecla | Acción |
|---|---|
| ↓ / ↑ | Marca la opción siguiente o anterior (da la vuelta al llegar al final) |
| Enter | Elige la opción marcada. Sin opción marcada, envía el formulario como siempre |
| Esc | Cierra la lista |
| Tab | Sale del campo y cierra la lista |

Accesibilidad: el campo sigue el patrón *combobox* de WAI-ARIA (`role="combobox"`, `aria-expanded`, `aria-activedescendant`) y la lista es un `listbox`, así los lectores de pantalla anuncian la opción marcada.

---

## 5. M03 · Confirmación

### 5.1 Celular

```text
┌─────────────────────────────────┐
│ 📅 Reserva tu cita              │
│                     Paso 3 de 3 │
│ ┌─────────────────────────────┐ │
│ │            ( ✅ )           │ │
│ │      ¡Cita confirmada!      │ │
│ │                             │ │
│ │   Martes 15 de diciembre    │ │
│ │  09:30 a 10:00 · 30 minutos │ │
│ │                             │ │
│ │  Agrégala a tu calendario   │ │
│ │ ┌─────────────────────────┐ │ │
│ │ │   📅 Google Calendar    │ │ │
│ │ └─────────────────────────┘ │ │
│ │ ┌─────────────────────────┐ │ │
│ │ │ ⬇ Apple u Outlook (.ics)│ │ │
│ │ └─────────────────────────┘ │ │
│ │                             │ │
│ │ Te enviamos un correo a     │ │
│ │ camila@gmail.com con el     │ │
│ │ detalle y un enlace para    │ │
│ │ cambiar o cancelar tu cita. │ │
│ │                             │ │
│ │ Recibirás recordatorios por │ │
│ │ WhatsApp 24 h y 2 h antes.  │ │
│ │ ┌─────────────────────────┐ │ │
│ │ │    Volver al inicio     │ │ │
│ │ └─────────────────────────┘ │ │
│ └─────────────────────────────┘ │
└─────────────────────────────────┘
```

### 5.2 Variantes de M03

| Caso | Texto de recordatorios |
|---|---|
| Aceptó los avisos | Recibirás recordatorios por WhatsApp 24 h y 2 h antes. |
| No aceptó los avisos | No te enviaremos recordatorios por WhatsApp porque no aceptaste los avisos. |

### 5.3 Agregar al calendario

| Botón | Qué hace |
|---|---|
| 📅 Google Calendar | Abre Google Calendar en otra pestaña con el evento "Cita reservada" listo para guardar |
| ⬇ Apple u Outlook (.ics) | Descarga `cita.ics`, que abre el calendario del dispositivo. Incluye un aviso 2 h antes |

Las horas se envían en UTC, convertidas desde la hora de Chile (considera el horario de verano).

> Pendiente de la Etapa 2: si la API responde que la hora se ocupó (CU02 A1), no se llega a M03. Se vuelve a M01 con el aviso "Ese horario acaba de ser reservado". Cuando exista el `token_gestion`, M03 también tendrá un enlace directo para cambiar o cancelar (M04).
