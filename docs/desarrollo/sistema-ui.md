# Sistema UI base, paleta y correo de confirmación

Documentación de los componentes reutilizables (`src/components/ui/`), tokens de color/tipografía y la plantilla HTML de confirmación de citas (`src/components/notificaciones/`).

---

## 1. Paleta de colores y tipografía

Tokens definidos en [src/app/globals.css](../../src/app/globals.css) combinando la identidad de la portada y las superficies neutras del login:

| Token CSS | Claro | Oscuro | Uso |
| :--- | :--- | :--- | :--- |
| `--calipso` | `#00D2D3` | `#00D2D3` | Acento de marca, foco, badges `info` y botón `secondary` |
| `--calipso-dark` | `#0891B2` | `#0891B2` | Texto/bordes calipso con alto contraste sobre fondo claro |
| `--charcoal` | `#121316` | `#121316` | Botón `primary`, encabezados fuertes y bloque de correo |
| `--surface-page` | `#FAFAFA` | `#09090B` | Fondo general de páginas y correos |
| `--surface-card` | `#FFFFFF` | `#111113` | Tarjetas, modales y contenedores |
| `--surface-border` | `#E2E8F0` | `rgba(255,255,255,0.08)` | Bordes sutiles |
| `--text-primary` | `#121316` | `#F4F4F5` | Títulos y contenido principal |
| `--text-secondary` | `#64748B` | `#A1A1AA` | Descripciones y etiquetas secundarias |

**Tipografía:**
- `--font-sans`: `Inter` (interfaz, títulos, cuerpo).
- `--font-mono`: `JetBrains Mono` (etiquetas técnicas, horarios, códigos).

---

## 2. Componentes reutilizables (`src/components/ui/`)

Importación desde `@/components/ui`:

```tsx
import { Button, Input, Card, CardHeader, CardContent, Badge, Alert } from '@/components/ui';
```

| Componente | Props clave | Variantes |
| :--- | :--- | :--- |
| `Button` | `variant`, `size`, `loading`, `fullWidth`, `leftIcon`, `rightIcon` | `primary`, `secondary`, `outline`, `ghost`, `danger` |
| `Input` | `label`, `error`, `hint`, `leftIcon`, `rightSlot` | Soporta `ref`, `aria-invalid` y `aria-describedby` automáticos |
| `Card` | `padded` + subcomponentes `CardHeader`, `CardContent`, `CardFooter` | Superficie claro/oscuro consistente |
| `Badge` | `variant`, `dot` | `neutral`, `success`, `warning`, `danger`, `info` |
| `Alert` | `variant`, `title`, `icon` | `info`, `success`, `warning`, `danger` (`role="alert"` en `danger`) |

---

## 3. Correo de confirmación (`src/components/notificaciones/` y `src/lib/notificaciones/`)

- **Plantilla HTML:** `renderCorreoConfirmacion(datos)` en `src/components/notificaciones/CorreoConfirmacion.ts` (tablas + estilos inline compatibles con Gmail/Outlook, escape HTML y validación de URL).
- **Datos de prueba:** `DATOS_CORREO_MOCK` en `src/components/notificaciones/datos-mock.ts`.
- **Envío real (`RF04`):** `enviarCorreoConfirmacion(params)` en `src/lib/notificaciones/correo.ts` usando la API REST de **Resend** (`RESEND_API_KEY` y `EMAIL_FROM`).
  - Se invoca al crear una cita en `POST /api/citas` incluyendo `/cita/<token_gestion>`.
  - Nunca lanza excepción para no romper la reserva (`RNF08`).
  - Registra el resultado en la tabla `notificaciones` (`confirmacion` / `correo`) con estado `enviado`, `fallido` o `pendiente` (cuando aún faltan variables de entorno de Resend).
