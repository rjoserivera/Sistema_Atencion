# Página 404 y manejo de errores (`Sleuth404`)

Documentación de la pantalla interactiva para rutas inexistentes y errores inesperados en la aplicación.

---

## 1. Dónde se activa

| Archivo | Cuándo se muestra |
|---|---|
| `src/app/not-found.tsx` | Cualquier URL que no coincida con una ruta existente (ej. `/404`, `/no-existe`) o cuando se invoca `notFound()` |
| `src/app/error.tsx` | Ante cualquier error de ejecución en un segmento de la app; muestra el mismo escenario visual e incluye un botón **Reintentar** (`reset`) |

---

## 2. Componentes y recursos

| Archivo | Función |
|---|---|
| `src/components/shared/Sleuth404.tsx` | Escena interactiva completa en React (`requestAnimationFrame`, cinemática inversa de piernas, seguimiento de lupa, huellas y globo de texto) |
| `src/components/shared/sleuth-404.css` | Estilos aislados bajo `.sleuth-root` con paleta Calipso (`#00D2D3`), Blanco (`#FFFFFF`) y Carbón (`#121316`) |
| `public/textures/grain.png` | Textura sutil de papel aplicada sobre el fondo de la escena |

---

## 3. Comportamiento interactivo

- **Lupa como cursor:** Una segunda capa con el texto `404` y notas escondidas en el suelo (`barrido`, `nada`, `revisado dos veces`, etc.) se recorta mediante `clip-path: circle(...)` y se amplía (`scale(1.3)`) exactamente bajo el lente.
- **Pájaro investigador:** Patrulla el suelo automáticamente hasta que detecta el puntero o toque en pantalla; camina hacia la lupa dejando huellas temporales y emite comentarios breves cuando se detiene.
- **Accesibilidad (`prefers-reduced-motion`):** Si el usuario tiene movimiento reducido activado en su sistema, la escena se posa en un cuadro estático sin persecución ni animación de polvo, manteniendo el texto y el botón **Volver al inicio** (`/`).
