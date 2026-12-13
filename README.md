<div align="center">

# 📅 Sistema de Agendamiento de Citas

**Reserva en línea, sin choques de horario, con recordatorios automáticos y un panel en tiempo real.**

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Twilio](https://img.shields.io/badge/Twilio-F22F46?style=for-the-badge&logo=twilio&logoColor=white)
![Resend](https://img.shields.io/badge/Resend-000000?style=for-the-badge&logo=resend&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

![Estado](https://img.shields.io/badge/estado-en%20desarrollo-orange?style=flat-square)
![Equipo](https://img.shields.io/badge/equipo-4%20integrantes-blue?style=flat-square)
![Licencia](https://img.shields.io/badge/licencia-MIT-green?style=flat-square)

[Descripción](#-descripción) · [Funcionalidades](#-funcionalidades) · [Arquitectura](#-arquitectura) · [Tecnologías](#-tecnologías) · [Instalación](#-instalación) · [Equipo](#-equipo-y-organización) · [Roadmap](#-roadmap)

</div>

---

## 📖 Descripción

Este proyecto es un sistema de agendamiento pensado para negocios que trabajan con **reserva previa**, como peluquerías, clínicas o talleres.

Centraliza en un solo lugar la reserva de citas, el control de disponibilidad, los avisos automáticos y el seguimiento diario del negocio.

| 👤 Quién lo usa | ✨ Qué puede hacer |
|---|---|
| **Cliente** | Elegir fecha y hora, dejar sus datos y recibir confirmación y recordatorios |
| **Administrador** | Iniciar sesión, ver las citas en tiempo real, cancelar y reagendar |

## 🎯 Problemas que resuelve

| ⚠️ Problema | ✅ Solución |
|---|---|
| Dos citas en el mismo horario | El sistema valida la disponibilidad antes de confirmar y la base de datos lo impide |
| Clientes que olvidan su cita | Recordatorios automáticos por WhatsApp 24 h y 2 h antes |
| Agenda llevada a mano | Panel administrativo que se actualiza solo |

## 🚀 Funcionalidades

- [x] Selección guiada de fecha y hora
- [x] Validación de disponibilidad sin solapamientos
- [x] Correo de confirmación
- [x] Recordatorios por WhatsApp (24 h y 2 h antes)
- [x] Panel de administrador en tiempo real
- [x] Cancelar y reagendar citas
- [x] Despliegue en la nube

> 📝 *Estado real de cada punto en el [Roadmap](#-roadmap).*

## 🏗️ Arquitectura

```mermaid
flowchart LR
    C[👤 Cliente] -->|Agenda| N[Next.js<br/>Pantallas + API]
    A[🛠️ Administrador] -->|Panel| N
    N <-->|Datos y tiempo real| S[(Supabase<br/>PostgreSQL)]
    S -->|Tarea programada| N
    N -->|WhatsApp| T[Twilio]
    N -->|Correo| R[Resend / Brevo]
    N -. alojado en .-> V[Vercel]
```

**Responsabilidad de cada pieza**

| Pieza | Rol |
|---|---|
| **Next.js** | Interfaz para clientes y administradores y lógica central |
| **Supabase** | Base de datos, autenticación, tiempo real y disparador de recordatorios |
| **Twilio** | Envío de mensajes de WhatsApp |
| **Resend o Brevo** | Envío de correos |
| **Vercel** | Publicación en la nube |

### 🔁 Flujo de una reserva

```mermaid
sequenceDiagram
    actor Cliente
    participant Web as Next.js
    participant DB as Supabase
    participant Aviso as Twilio / Correo
    Cliente->>Web: Elige fecha y hora
    Web->>DB: ¿Está libre el bloque?
    DB-->>Web: Sí
    Cliente->>Web: Envía sus datos
    Web->>DB: Guarda la cita
    Web->>Aviso: Correo de confirmación
    DB-->>Web: Tarea programada: 24 h antes
    Web->>Aviso: WhatsApp recordatorio
    DB-->>Web: Tarea programada: 2 h antes
    Web->>Aviso: WhatsApp recordatorio
```

## 🧰 Tecnologías

| Categoría | Tecnología | Uso |
|---|---|---|
| Framework | **Next.js** | Pantallas y API en un solo proyecto |
| Lenguaje | **TypeScript** | Código más seguro |
| Estilos | **Tailwind CSS** | Diseño adaptable a celular |
| Base de datos | **Supabase (PostgreSQL)** | Citas, clientes y notificaciones |
| Tiempo real | **Supabase Realtime** | Panel que se actualiza solo |
| Autenticación | **Supabase Auth** | Acceso del administrador |
| WhatsApp | **Twilio** | Recordatorios |
| Correo | **Resend o Brevo** | Confirmaciones |
| Hosting | **Vercel** | Despliegue |
| Control de versiones | **Git y GitHub** | Ramas y pull requests |

> ⚠️ *Las versiones exactas se fijan en `package.json`.*

## 🗄️ Modelo de datos

```mermaid
erDiagram
    CLIENTES ||--o{ CITAS : agenda
    CITAS ||--o{ NOTIFICACIONES : genera
    CLIENTES {
        uuid id PK
        text nombre
        text telefono
        text correo
        boolean acepta_avisos
    }
    CITAS {
        uuid id PK
        uuid cliente_id FK
        timestamptz inicio
        text estado
        timestamptz creada_en
    }
    NOTIFICACIONES {
        uuid id PK
        uuid cita_id FK
        text tipo
        text canal
        text estado
        timestamptz enviada_en
    }
    HORARIOS {
        uuid id PK
        int dia_semana
        time hora_apertura
        time hora_cierre
    }
```

> 🔒 Una restricción única sobre el inicio de las citas no canceladas impide la doble reserva incluso si dos personas reservan al mismo tiempo.

## 📁 Estructura del proyecto

```text
sistema-agendamiento/
├── src/
│   ├── app/
│   │   ├── (cliente)/        # Agendar, confirmar, cancelar
│   │   ├── admin/            # Login y panel
│   │   └── api/              # Rutas de la API y recordatorios
│   ├── components/           # Componentes reutilizables
│   ├── lib/                  # Supabase, Twilio y correo
│   └── types/                # Tipos de TypeScript
├── supabase/
│   └── migrations/           # Cambios de la base de datos
├── docs/                     # Alcance, requisitos y diagramas
├── .env.example              # Variables sin claves reales
└── README.md
```

## ⚙️ Instalación

**Requisitos:** Node.js 20 o superior, una cuenta de Supabase, una de Twilio y una de Resend o Brevo.

```bash
# 1. Clonar el repositorio
git clone https://github.com/<usuario>/<repositorio>.git
cd <repositorio>

# 2. Instalar dependencias
npm install

# 3. Crear tu archivo de variables
cp .env.example .env.local

# 4. Iniciar en modo desarrollo
npm run dev
```

La aplicación queda en `http://localhost:3000`.

### 🔑 Variables de entorno

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Twilio (WhatsApp)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_WHATSAPP_FROM=

# Correo
RESEND_API_KEY=
EMAIL_FROM=

# Seguridad de las tareas programadas
CRON_SECRET=
```

> 🚫 **Nunca subas `.env.local` al repositorio.** La clave `SUPABASE_SERVICE_ROLE_KEY` solo se usa en el servidor.

## 🧪 Pruebas

| Prueba | Resultado esperado |
|---|---|
| Dos personas reservan la misma hora a la vez | Solo una lo logra |
| Reservar una fecha pasada | Se rechaza |
| Entrar al panel sin sesión | Acceso denegado |
| Cancelar una cita | Se cancelan sus recordatorios |
| Usar desde un celular | Se ve y funciona bien |

## 🌐 Despliegue

1. Subir el repositorio a GitHub.
2. Importar el proyecto en **Vercel**.
3. Cargar las variables de entorno.
4. Cada cambio unido a `main` se publica automáticamente.

## 👥 Equipo y organización

| Integrante | Funcionalidad | Cargo extra |
|---|---|---|
| **A** (nombre) | Agendamiento del cliente | Revisión de pull requests |
| **B** (nombre) | Panel de administrador en tiempo real | Pruebas (QA) |
| **C** (nombre) | Sesión, cancelar y reagendar | Documentación |
| **D** (nombre) | Correos, WhatsApp y recordatorios | Despliegue |

### 🌿 Flujo de ramas

```text
main                  ← solo código estable
└── develop           ← aquí se junta todo
    ├── feature/agendar
    ├── feature/panel
    ├── feature/gestion-citas
    └── feature/avisos
```

**Reglas**

- Pull requests pequeños y frecuentes.
- Cada pull request lo revisa otro integrante.
- Antes de subir, traer los últimos cambios de `develop`.
- Avisar al grupo antes de cambiar una tabla.

**Mensajes de commit:** `feat:` nueva función · `fix:` corrección · `docs:` documentación · `test:` pruebas.

## 🗺️ Roadmap

- [ ] **Etapa 0:** alcance, requisitos, diagramas y mockups
- [ ] **Etapa 1:** repositorio, proyecto base, tablas y primer despliegue
- [ ] **Etapa 2:** agendamiento, panel, gestión de citas y avisos en paralelo
- [ ] **Etapa 3:** integración, pruebas, despliegue final y demo

**Ideas a futuro:** pagos en línea, varios profesionales, varias sucursales, aplicación móvil.

## 🔐 Datos personales

El sistema guarda nombre, teléfono y correo de los clientes. Se piden con consentimiento y solo los ve el administrador. Se debe considerar la **Ley 21.719** de protección de datos personales de Chile.

## 📄 Licencia

Distribuido bajo la licencia **MIT**.

<div align="center">

Hecho con ☕ y mucho `git merge` por el equipo.

</div>
