# 04 · Diagramas de flujo

## 1. Agendar una cita

```mermaid
flowchart TD
    A([Inicio]) --> B[El cliente elige una fecha]
    B --> C{¿Hay horas libres?}
    C -- No --> D[Mostrar mensaje y sugerir otra fecha]
    D --> B
    C -- Sí --> E[El cliente elige una hora]
    E --> F[Completa nombre, teléfono y correo y acepta avisos]
    F --> G{¿Datos válidos?}
    G -- No --> H[Mostrar errores]
    H --> F
    G -- Sí --> I{¿El bloque sigue libre?}
    I -- No --> J[Informar y mostrar otras horas]
    J --> E
    I -- Sí --> K[Guardar la cita como confirmada]
    K --> L[Mostrar confirmación]
    L --> M[Enviar correo de confirmación]
    M --> N[Programar recordatorios de 24 h y 2 h]
    N --> O([Fin])
```

> La pregunta «¿El bloque sigue libre?» se hace dos veces: en la pantalla y en la base de datos, que es la que garantiza que no haya choques.

## 2. Cancelar o reagendar

```mermaid
flowchart TD
    A([Inicio]) --> B[El cliente abre su enlace personal]
    B --> C{¿Enlace válido?}
    C -- No --> D[Mostrar error] --> Z([Fin])
    C -- Sí --> E{¿Dentro del plazo?}
    E -- No --> F[Indicar que debe contactar al negocio] --> Z
    E -- Sí --> G{¿Qué desea hacer?}
    G -- Cancelar --> H[Confirmar cancelación]
    H --> I[Estado = cancelada]
    I --> J[Liberar el bloque y anular recordatorios]
    J --> Z
    G -- Reagendar --> K[Elegir nueva fecha y hora]
    K --> L{¿Bloque libre?}
    L -- No --> K
    L -- Sí --> M[Actualizar la cita]
    M --> N[Reprogramar recordatorios]
    N --> Z
```

## 3. Recordatorios automáticos

```mermaid
flowchart TD
    A([Tarea programada en Supabase]) --> B[Llama a la API de Next.js con el secreto]
    B --> C{¿Secreto correcto?}
    C -- No --> D[Rechazar] --> Z([Fin])
    C -- Sí --> E[Buscar citas confirmadas a 24 h o 2 h]
    E --> F{¿Hay citas?}
    F -- No --> Z
    F -- Sí --> G{¿Aviso ya enviado o cliente sin consentimiento?}
    G -- Sí --> H[Omitir]
    G -- No --> I[Enviar WhatsApp con Twilio]
    I --> J{¿Se envió?}
    J -- Sí --> K[Registrar como enviado]
    J -- No --> L[Registrar como fallido]
    H --> Z
    K --> Z
    L --> Z
```

## 4. Acceso del administrador

```mermaid
flowchart TD
    A([Entra a /admin]) --> B{¿Tiene sesión?}
    B -- No --> C[Mostrar inicio de sesión]
    C --> D{¿Credenciales correctas?}
    D -- No --> E[Mostrar error] --> C
    D -- Sí --> F[Mostrar el panel]
    B -- Sí --> F
    F --> G[Ver, cancelar o reagendar citas]
```
