# 06 · Diagrama de arquitectura

## 1. Vista general

```mermaid
flowchart LR
    subgraph Usuarios
        C[👤 Cliente]
        A[🛠️ Administrador]
    end

    subgraph Vercel[☁️ Vercel]
        N[Next.js<br/>Pantallas + API]
    end

    subgraph Supabase[🗄️ Supabase]
        DB[(PostgreSQL)]
        AU[Auth]
        RT[Realtime]
        CR[Tarea programada]
    end

    TW[Twilio<br/>WhatsApp]
    EM[Resend o Brevo<br/>Correo]

    C -->|Agenda| N
    A -->|Panel| N
    N <--> DB
    N <--> AU
    RT -->|Cambios en vivo| A
    CR -->|Llama cada cierto tiempo| N
    N --> TW
    N --> EM
    DB --> RT
```

## 2. Responsabilidades

| Componente | Responsabilidad | Quién lo toca |
|---|---|---|
| **Next.js (pantallas)** | Calendario, formularios y panel | Todos, según su funcionalidad |
| **Next.js (API)** | Validar, guardar y enviar avisos | Todos, según su funcionalidad |
| **Supabase PostgreSQL** | Guardar datos y garantizar que no haya choques | Quien modifique tablas avisa al grupo |
| **Supabase Auth** | Sesión del administrador | Integrante de la funcionalidad de sesión |
| **Supabase Realtime** | Actualizar el panel sin recargar | Integrante del panel |
| **Tarea programada** | Disparar los recordatorios | Integrante de avisos |
| **Twilio** | Enviar WhatsApp | Integrante de avisos |
| **Resend o Brevo** | Enviar correos | Integrante de avisos |
| **Vercel** | Publicar el sistema | Responsable de despliegue |

## 3. Recordatorios

La tarea programada de Supabase llama cada pocos minutos a una ruta de la API de Next.js, por ejemplo `/api/recordatorios`. La ruta:

1. Comprueba el secreto `CRON_SECRET` en la cabecera.
2. Busca citas confirmadas cuyo inicio esté a 24 h o 2 h.
3. Envía el WhatsApp si el cliente aceptó los avisos y el aviso no se envió antes.
4. Registra el resultado en `notificaciones`.

> Si la programación en Supabase da problemas, la alternativa es una tarea programada de Vercel que llame a la misma ruta. Como la lógica está en la API, el cambio es mínimo.

## 4. Entornos

| Entorno | Para qué | Datos |
|---|---|---|
| Local | Desarrollo de cada integrante | Proyecto de Supabase de pruebas |
| Producción | Uso real y demo | Proyecto de Supabase de producción |

## 5. Seguridad

- Las claves van en variables de entorno; `.env.local` está en `.gitignore`.
- La clave de servicio de Supabase solo se usa en el servidor.
- Las rutas del panel exigen sesión.
- La ruta de recordatorios exige el secreto.
- Las tablas tienen reglas de acceso (RLS).

## 6. Variables de entorno

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Dirección del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave de servicio (solo servidor) |
| `TWILIO_ACCOUNT_SID` | Cuenta de Twilio |
| `TWILIO_AUTH_TOKEN` | Clave de Twilio |
| `TWILIO_WHATSAPP_FROM` | Número de WhatsApp emisor |
| `RESEND_API_KEY` | Clave del servicio de correo |
| `EMAIL_FROM` | Remitente de los correos |
| `CRON_SECRET` | Protege la ruta de recordatorios |
