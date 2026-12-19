# Login administrativo (`/admin/login`)

Documentación de la vista de acceso al panel de administración.

---

## 1. Qué hace

- Permite iniciar sesión con **correo electrónico** y **contraseña** validados contra **Supabase Auth**.
- Permite solicitar la **recuperación de contraseña** (`¿Olvidaste tu contraseña?`) enviando un enlace al correo ingresado.
- Muestra un saludo personalizado (`"Hola, bienvenido, <usuario>"`) antes de redirigir a `/admin/panel`.
- Protege el acceso a `/admin/*` mediante `AdminAuthGuard` para que el panel solo sea accesible con sesión activa.

---

## 2. Estructura visual y componentes

| Archivo | Función |
|---|---|
| `src/app/admin/login/page.tsx` | Ruta `/admin/login` |
| `src/components/gestion/AdminLoginNavbar.tsx` | Barra superior con enlaces (`Inicio`, `Reservar`, `Sistema`, `Iniciar sesión`), menú móvil y selector de **modo oscuro/claro** (`localStorage`: `agendasimple-tema`) |
| `src/components/gestion/LoginAdminForm.tsx` | Layout en 2 columnas: bloque izquierdo en celestito con las funciones del panel y formulario central/derecho con estados de login, recuperación y bienvenida |
| `src/components/gestion/RelojMascota.tsx` | Mascota reloj SVG que parpadea, sigue el cursor y el texto del correo, se tapa los ojos al enfocar la contraseña, espía al revelarla y sonríe al entrar |
| `src/components/gestion/login-den.css` | Estilos de campos con etiqueta flotante, brillo dinámico sobre la tarjeta, mascota reloj, botón tipo puerta con personaje caminando y reglas `.dark` |
| `src/components/gestion/sesion-mock.ts` | Cliente Supabase Auth (`iniciarSesionAdmin`, `solicitarRecuperacionClave`, `cerrarSesionAdmin`, `useSesionAdmin`) |
| `src/components/gestion/AdminAuthGuard.tsx` | Guardia de rutas para `/admin/*` |

---

## 3. Bloque informativo del panel (columna izquierda)

En pantallas de escritorio (`lg`), la columna izquierda agrupa en un contenedor celestito las capacidades principales del panel:

- **Agenda en tiempo real:** confirmar, reagendar o cancelar citas con sincronización automática.
- **Bloqueo anti-choques:** índice único en PostgreSQL para evitar citas repetidas.
- **WhatsApp 24 h y 2 h + Correos:** recordatorios automáticos y trazabilidad de avisos.
- **Sesión protegida y control de estado:** administración de servicios, horarios y estados validada con Supabase Auth.

---

## 4. Flujo de inicio de sesión

1. El usuario completa correo y contraseña (validación de formato y mínimo 6 caracteres).
2. `iniciarSesionAdmin` autentica con `supabase.auth.signInWithPassword`.
3. Al confirmar credenciales válidas, el botón ejecuta la animación de puerta abierta con el personaje entrando.
4. La vista cambia al saludo `"Hola, bienvenido, <usuario>"` y tras `1.5 s` redirige con `router.replace("/admin/panel")`.
