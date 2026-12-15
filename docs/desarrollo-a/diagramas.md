# Desarrollo A · Diagramas UML

Diagramas de la funcionalidad **A**. Los de la Etapa 1 muestran el código actual; los marcados como **Etapa 2** son el diseño propuesto para la API.

| N.º | Diagrama | Qué muestra |
|---|---|---|
| 1 | Componentes | Cómo se organizan las piezas de `/reservar` |
| 2 | Clases | Tipos de datos y funciones principales |
| 3 | Estados | Paso a paso de la reserva |
| 4 | Secuencia · Etapa 1 | Flujo actual con datos ficticios |
| 5 | Secuencia · Etapa 2 | Flujo con API y base de datos |
| 6 | Actividad | Cálculo de las horas disponibles de un día |

> Los diagramas usan Mermaid y GitHub los muestra como imagen. Los diagramas generales del proyecto están en [03](../03-casos-de-uso.md), [04](../04-diagrama-de-flujo.md), [05](../05-modelo-datos.md) y [06](../06-arquitectura.md).

---

## 1. Diagrama de componentes

```mermaid
flowchart TB
    subgraph Ruta["src/app/(cliente)/reservar"]
        Page["page.tsx<br/>Componente de servidor"]
    end

    subgraph Reserva["src/components/reserva"]
        Flujo["FlujoReserva<br/>paso y estado compartido"]
        Selector["SelectorFechaHora<br/>M01"]
        Cal["Calendario"]
        Grilla["GrillaHoras"]
        Form["FormularioDatos<br/>M02"]
        Conf["Confirmacion<br/>M03"]
        Hook["useAhoraSantiago"]
        Fechas["fechas.ts"]
        Mock["datos-mock.ts"]
    end

    Tipos["src/types/index.ts<br/>Horario, Bloqueo"]
    API["GET /api/disponibilidad<br/>POST /api/citas<br/>(Etapa 2)"]

    Page --> Flujo
    Flujo --> Selector
    Flujo --> Form
    Flujo --> Conf
    Selector --> Cal
    Selector --> Grilla
    Selector --> Hook
    Selector --> Mock
    Hook --> Fechas
    Cal --> Fechas
    Mock --> Fechas
    Mock --> Tipos
    Form --> Fechas
    Form --> Mock
    Conf --> Fechas
    Conf --> Mock
    Conf -. enlaces .-> Cal2["Google Calendar / archivo .ics"]
    Mock -. se reemplaza por .-> API
    Form -. enviará a .-> API
```

| Componente | Tipo | Responsabilidad |
|---|---|---|
| `page.tsx` | Servidor | Título, metadatos y contenedor responsive |
| `FlujoReserva` | Cliente | Guarda el paso actual, la selección y los datos; sincroniza el paso con el historial (`?paso=`) y maneja el foco y el scroll |
| `SelectorFechaHora` | Cliente | M01: une calendario, horas y barra Continuar |
| `Calendario` | Cliente | Dibuja el mes y avisa qué día se eligió |
| `GrillaHoras` | Cliente | Dibuja los bloques y avisa qué hora se eligió |
| `FormularioDatos` | Cliente | M02: campos, validación y envío |
| `Confirmacion` | Cliente (lo usa `FlujoReserva`) | M03: muestra el resultado, sin estado propio |
| `useAhoraSantiago` | Hook | Hora actual de Chile, solo en el navegador |
| `fechas.ts` | Utilidades | Cálculos de fechas sin depender de la zona del navegador |
| `datos-mock.ts` | Datos ficticios | Horarios, feriados y horas ocupadas de prueba |

---

## 2. Diagrama de clases

```mermaid
classDiagram
    direction LR

    class Horario {
        <<types/index.ts>>
        +string id
        +number dia_semana
        +string hora_apertura
        +string hora_cierre
        +number duracion_minutos
    }

    class Bloqueo {
        <<types/index.ts>>
        +string id
        +string fecha
        +string motivo
    }

    class BloqueHorario {
        +string hora
        +EstadoBloque estado
    }

    class EstadoBloque {
        <<enumeration>>
        disponible
        ocupado
    }

    class SeleccionFechaHora {
        +string fecha
        +string hora
    }

    class DatosCliente {
        +string nombre
        +string telefono
        +string correo
        +boolean aceptaAvisos
    }

    class AhoraSantiago {
        +string fecha
        +number minutos
    }

    class MesCalendario {
        +number anio
        +number mes
    }

    class datos_mock {
        <<módulo>>
        +ANTICIPACION_MINIMA_MINUTOS = 120
        +DURACION_CITA_MINUTOS = 30
        +HORARIOS_MOCK : Horario[]
        +BLOQUEOS_MOCK : Bloqueo[]
        +esDiaReservable(fecha, hoy) boolean
        +bloquesDelDia(fecha, ahora) BloqueHorario[]
        +tieneHorasLibres(fecha, ahora) boolean
        +proximaHoraLibre(ahora) SeleccionFechaHora
    }

    class fechas {
        <<módulo>>
        +instanteEnSantiago(Date) string
        +aInstanteUTC(fecha, hora) Date
        +sumarDias(fecha, n) string
        +mesesEntre(desde, hasta) number
        +diaSemana(fecha) number
        +semanasDelMes(MesCalendario) string[][]
        +sumarMeses(MesCalendario, n) MesCalendario
        +aMinutos(hora) number
        +aHora(minutos) string
        +fechaLarga(fecha) string
        +fechaCorta(fecha) string
    }

    class FormularioDatos {
        <<módulo>>
        +DATOS_VACIOS : DatosCliente
        +telefonoCompleto(telefono) string
        +sugerirCorreo(correo) string
        +opcionesDominio(correo) string[]
        -validar(DatosCliente) Errores
        -distancia(a, b) number
    }

    BloqueHorario --> EstadoBloque
    datos_mock ..> Horario : usa
    datos_mock ..> Bloqueo : usa
    datos_mock ..> BloqueHorario : crea
    datos_mock ..> AhoraSantiago : recibe
    datos_mock ..> SeleccionFechaHora : sugiere
    fechas ..> MesCalendario : usa
    FormularioDatos ..> DatosCliente : valida
```

**Formato de los datos**

| Dato | Formato | Ejemplo |
|---|---|---|
| `fecha` | `AAAA-MM-DD` | `2026-12-15` |
| `hora` | `HH:mm`, hora de Chile | `09:30` |
| `minutos` | Minutos desde las 00:00 | `570` = 09:30 |
| `telefono` | 8 dígitos sin prefijo | `87654321` → `+56987654321` |
| `dia_semana` | 0 = domingo … 6 = sábado | `2` = martes |
| `motivo` (Bloqueo) | Texto o `null` | `Navidad` |

---

## 3. Diagrama de estados · Paso a paso

```mermaid
stateDiagram-v2
    [*] --> Cargando
    Cargando --> M01 : el navegador conoce la hora de Chile

    state M01 {
        [*] --> SinFecha
        SinFecha --> FechaElegida : elige un día
        SinFecha --> HoraElegida : Elegir esta hora (próxima libre)
        FechaElegida --> FechaElegida : cambia de día (se borra la hora)
        FechaElegida --> HoraElegida : elige una hora libre
        HoraElegida --> FechaElegida : cambia de día
        HoraElegida --> HoraElegida : cambia de hora o toca el mismo día (sin cambios)
    }

    M01 --> M02 : Continuar (agrega ?paso=2 al historial)
    M02 --> M01 : Volver, Cambiar o Atrás (conserva todo)

    state M02 {
        [*] --> Editando
        Editando --> ConErrores : sale de un campo inválido o Confirmar con errores
        ConErrores --> ConErrores : corrige (errores en vivo)
        ConErrores --> Editando : todos los campos válidos
        Editando --> Enviando : Confirmar con datos válidos
    }

    M02 --> M03 : cita guardada (reemplaza M02 por ?paso=3)
    M02 --> M01 : hora ya ocupada (Etapa 2)
    M03 --> M01 : Atrás del navegador (reserva nueva, sin datos)
    M03 --> [*] : Volver al inicio
```

---

## 4. Diagrama de secuencia · Etapa 1 (actual, datos ficticios)

```mermaid
sequenceDiagram
    actor C as Cliente
    participant F as FlujoReserva
    participant S as SelectorFechaHora (M01)
    participant M as datos-mock
    participant D as FormularioDatos (M02)
    participant K as Confirmacion (M03)

    C->>S: Abre /reservar
    S->>S: useAhoraSantiago() lee la hora de Chile
    C->>S: Elige un día
    S->>M: bloquesDelDia(fecha, ahora)
    M-->>S: BloqueHorario[]
    C->>S: Elige una hora y pulsa Continuar
    S->>F: onContinuar({ fecha, hora })
    F->>D: Muestra M02 con el resumen
    C->>D: Escribe sus datos y pulsa Confirmar cita
    D->>D: validar(datos)
    alt Datos inválidos
        D-->>C: Errores bajo cada campo
    else Datos válidos
        D->>D: Simula el envío (0,8 s)
        D->>F: onConfirmar(datos)
        F->>K: Muestra M03
        K-->>C: ¡Cita confirmada!
    end
```

---

## 5. Diagrama de secuencia · Etapa 2 (propuesto, con API)

```mermaid
sequenceDiagram
    actor C as Cliente
    participant UI as Pantallas M01–M03
    participant AD as GET /api/disponibilidad
    participant AC as POST /api/citas
    participant DB as Supabase PostgreSQL
    participant AV as Avisos (D)

    C->>UI: Elige un día
    UI->>AD: fecha=AAAA-MM-DD
    AD->>DB: horarios, bloqueos y citas activas del día
    DB-->>AD: filas
    AD->>AD: Calcula bloques (RN01, RN02, RN03)
    AD-->>UI: [{ hora, estado }]

    C->>UI: Elige hora, escribe datos y confirma
    UI->>UI: Valida datos (mismas reglas que la API)
    UI->>AC: { fecha, hora, nombre, telefono, correo, aceptaAvisos }
    AC->>AC: Valida datos, fecha y hora
    alt Datos inválidos
        AC-->>UI: 400 + errores por campo
        UI-->>C: Muestra errores en M02
    else Datos válidos
        AC->>DB: Crea o reutiliza cliente
        AC->>DB: INSERT cita (estado confirmada)
        alt Bloque ya tomado (error 23505)
            DB-->>AC: Violación de citas_inicio_activa
            AC-->>UI: 409 "Ese horario acaba de ser reservado"
            UI-->>C: Vuelve a M01 con el aviso
        else Guardada
            DB-->>AC: cita con token_gestion
            AC->>AV: Correo de confirmación con enlace /cita/[token]
            Note over AC,AV: Si el correo falla, la cita queda guardada (RNF08)
            AC-->>UI: 201 + cita
            UI-->>C: M03 ¡Cita confirmada!
        end
    end
```

| Respuesta | Cuándo | Qué hace la pantalla |
|---|---|---|
| `200` | Disponibilidad calculada | Dibuja la grilla |
| `201` | Cita creada | Muestra M03 |
| `400` | Datos inválidos | Muestra los errores en M02 |
| `409` | Bloque ocupado (`23505`) | Vuelve a M01 con aviso |
| `500` | Error inesperado | Mensaje genérico y opción de reintentar |

---

## 6. Diagrama de actividad · Horas disponibles de un día

Lógica de `bloquesDelDia` (hoy en `datos-mock.ts`; en la Etapa 2 la hará `GET /api/disponibilidad`).

```mermaid
flowchart TD
    A([Fecha elegida]) --> B{¿Hay horario para ese día de la semana?}
    B -- No --> Z1([Sin horas: fin de semana])
    B -- Sí --> C{¿Es feriado o bloqueo?}
    C -- Sí --> Z2([Sin horas: día bloqueado])
    C -- No --> D{¿Es una fecha pasada?}
    D -- Sí --> Z3([Sin horas: fecha pasada])
    D -- No --> E[Recorrer bloques desde la apertura<br/>de 30 en 30 min hasta el cierre]
    E --> F{¿La fecha es hoy y el bloque empieza<br/>antes de ahora + 2 h?}
    F -- Sí --> G[Omitir bloque] --> H
    F -- No --> I{¿Ya hay una cita activa<br/>en ese bloque?}
    I -- Sí --> J[Marcar ocupado] --> H
    I -- No --> K[Marcar disponible] --> H
    H{¿Quedan bloques?}
    H -- Sí --> F
    H -- No --> Z4([Lista de bloques])
```
