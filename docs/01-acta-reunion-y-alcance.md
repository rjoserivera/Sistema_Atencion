# 01 · Acta de reunión y alcance

> Este documento se completa **durante la reunión inicial**. Los campos con `____` se llenan ahí. Los acuerdos marcados como *propuesta* se confirman entre los 4.

## 1. Datos de la reunión

| Campo | Detalle |
|---|---|
| Proyecto | Sistema de Agendamiento de Citas |
| Fecha | ____ / ____ / 2026 |
| Hora y duración | ____ |
| Medio | Presencial / Videollamada |
| Moderador | ____ |
| Secretario (redacta el acta) | ____ |

**Asistentes**

| Integrante | Nombre | Presente |
|---|---|---|
| A | ____ | ☐ |
| B | ____ | ☐ |
| C | ____ | ☐ |
| D | ____ | ☐ |

## 2. Orden del día

1. Presentación del proyecto y de la especificación de referencia.
2. Definición del alcance.
3. Organización del equipo (funcionalidades y cargos extra).
4. Flujo de trabajo con Git y SourceTree.
5. Herramientas y canales de comunicación.
6. Plan de trabajo y fechas.
7. Dudas y pendientes.

## 3. Alcance del proyecto

### 3.1 Problema

Los negocios que atienden con reserva previa sufren tres problemas: citas que se superponen, clientes que olvidan su hora y falta de visibilidad de la agenda.

### 3.2 Objetivo general

Construir un sistema web que permita reservar citas en línea sin choques de horario, enviar recordatorios automáticos y mostrar las citas en tiempo real a un administrador.

### 3.3 Objetivos específicos

1. Permitir al cliente agendar eligiendo fecha y hora.
2. Validar la disponibilidad antes de confirmar y a nivel de base de datos.
3. Enviar confirmación por correo y recordatorios por WhatsApp 24 h y 2 h antes.
4. Entregar un panel de administrador con actualización en tiempo real.
5. Permitir cancelar y reagendar citas.
6. Publicar el sistema en la nube.

### 3.4 Qué incluye

- Reserva de citas por el cliente.
- Cancelar y reagendar (cliente mediante enlace y administrador desde el panel).
- Correo de confirmación y recordatorios por WhatsApp.
- Inicio de sesión y panel del administrador.
- Despliegue en Vercel.
- Documentación del proyecto.

### 3.5 Qué no incluye (por ahora)

- Pagos en línea.
- Aplicación móvil nativa.
- Varias sucursales o varios profesionales.
- Reportes avanzados.

### 3.6 Supuestos y restricciones

| Tipo | Detalle |
|---|---|
| Supuesto | Se atiende a una persona a la vez (*propuesta*) |
| Supuesto | Cada cita dura 30 minutos (*propuesta*) |
| Supuesto | Un solo negocio, con un administrador |
| Restricción | Se usan las tecnologías de la especificación: Next.js, Supabase, Twilio, Resend o Brevo y Vercel |
| Restricción | Los planes gratuitos tienen límites de envío |
| Restricción | WhatsApp con Twilio requiere plantilla aprobada |
| Restricción | Fecha de entrega: ____ |

### 3.7 Criterios de éxito

- No se puede crear dos citas activas en el mismo bloque.
- Llegan la confirmación y los dos recordatorios, sin duplicarse.
- Una cita nueva aparece en el panel sin recargar la página.
- El sistema funciona en celular y en computador.
- El sistema está publicado y accesible desde internet.

### 3.8 Entregables

Documentación inicial, código en el repositorio, sistema desplegado, manual de usuario y presentación con demo.

## 4. Organización del equipo (propuesta)

| Integrante | Funcionalidad | Cargo extra |
|---|---|---|
| A | Agendamiento del cliente | Revisión de cambios |
| B | Panel de administrador en tiempo real | Pruebas (QA) |
| C | Inicio de sesión, cancelar y reagendar | Documentación |
| D | Correos, WhatsApp y recordatorios | Despliegue |

El **responsable de release** de cada semana rota entre los 4 (ver documento 09).

## 5. Acuerdos de flujo de trabajo con Git

Herramienta: **SourceTree** con repositorio en GitHub. El detalle está en `09-guia-de-ramas.md`.

1. Existe una rama **`base-inicial`** con la estructura mínima del proyecto.
2. **Todos parten creando su propia rama desde `base-inicial`.**
3. El nombre de cada rama sigue el formato:

   `nombre-inicialapellido-AAAA-MM-DD-descripcion`

   Ejemplo: `camila-p-2026-12-14-agendamiento-calendario`
4. **Al terminar la semana**, todas las ramas se juntan en una rama **`release/semana-NN`**.
5. En el release se **revisa que todo funcione**.
6. Si está funcional, el release se une a **`main`**.
7. Si hay errores, se siguen corrigiendo en el release y se trabaja **una o más semanas más** con él, hasta que esté funcional.
8. Nadie sube cambios directamente a `main`.

## 6. Herramientas y comunicación

| Uso | Herramienta |
|---|---|
| Control de versiones | Git con SourceTree y GitHub |
| Tablero de tareas | GitHub Projects o Trello (____) |
| Comunicación diaria | ____ (WhatsApp, Discord, etc.) |
| Documentos | Carpeta `docs/` del repositorio |
| Reuniones | Lunes: planificación. Viernes: revisión y release |

## 7. Acuerdos y pendientes

| N.º | Acuerdo o pendiente | Responsable | Fecha |
|---|---|---|---|
| 1 | Crear el repositorio y la rama `base-inicial` | ____ | ____ |
| 2 | Pedir la plantilla de WhatsApp en Twilio | ____ | ____ |
| 3 | Verificar el servicio de correo | ____ | ____ |
| 4 | Crear el tablero de tareas | ____ | ____ |
| 5 | ____ | ____ | ____ |

## 8. Firmas

| Integrante | Firma o confirmación |
|---|---|
| A | ____ |
| B | ____ |
| C | ____ |
| D | ____ |
