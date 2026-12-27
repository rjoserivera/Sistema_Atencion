# Desarrollo · Documentación del proyecto

Resumen técnico general de **AgendaSimple** (Sistema de Agendamiento de Citas) y sus módulos implementados en la carpeta `docs/desarrollo/`.

| Documento | Contenido |
|---|---|
| [README](README.md) | Resumen general del proyecto, stack y rutas |
| [Login](login.md) | Documentación de `/admin/login`, mascota reloj, modo oscuro y flujo con Supabase |
| [Página 404 y errores](pagina-404.md) | Documentación de la pantalla interactiva `Sleuth404` para rutas inexistentes y errores |

---

## 1. Stack tecnológico

- **Framework:** Next.js 16 (App Router, Turbopack, React 19, TypeScript)
- **Estilos:** Tailwind CSS v4 (`@custom-variant dark` con clase `.dark` en `<html>`) + CSS dedicado por módulo
- **Animaciones:** Framer Motion + CSS (`transform` / `opacity`) + soporte `prefers-reduced-motion`
- **Base de datos y autenticación:** Supabase (PostgreSQL + Supabase Auth)
- **Iconografía:** `lucide-react`

---

## 2. Identidad visual

| Token | Color | Uso principal |
|---|---|---|
| Calipso | `#00D2D3` / `#0891B2` | Acentos, botones activos, aro del reloj, lupa e indicadores |
| Carbón | `#121316` | Texto principal, botones primarios y superficies oscuras |
| Blanco / Fondo | `#FFFFFF` / `#F7F9FA` | Fondo base en modo claro y tarjetas principales |
| Modo oscuro | `#0B0D10` / `#16191F` | Fondo y tarjetas cuando `.dark` está activo |

---

## 3. Mapa de rutas principales

| Ruta | Propósito |
|---|---|
| `/` | Página principal del sistema |
| `/reservar` | Flujo de reserva de citas para clientes |
| `/cita/[token]` | Autogestión de cita mediante token |
| `/admin/login` | Acceso administrativo con Supabase Auth |
| `/admin/panel` | Panel de administración de agenda (protegido) |
| `*` (no encontrada) | Página 404 interactiva (`src/app/not-found.tsx`) |
| Error de ejecución | Captura de errores con `Sleuth404` (`src/app/error.tsx`) |
