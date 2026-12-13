# 09 · Guía de ramas con SourceTree

## 1. Ramas del proyecto

| Rama | Para qué sirve | Quién la toca |
|---|---|---|
| `main` | Código estable. Solo recibe releases que ya funcionan | Responsable de release |
| `base-inicial` | Estructura mínima del proyecto. Punto de partida de todos | Se crea una vez |
| `release/semana-NN` | Aquí se juntan las ramas de la semana y se prueba todo | Responsable de release |
| `nombre-inicial-fecha-descripcion` | Rama personal de trabajo | Cada integrante |

## 2. Nombre de las ramas personales

Formato:

```text
nombre-inicialapellido-AAAA-MM-DD-descripcion
```

| Parte | Regla | Ejemplo |
|---|---|---|
| nombre | Tu nombre, en minúsculas y sin tildes | `camila` |
| inicial | Inicial de tu apellido | `p` |
| fecha | Día en que creas la rama, año-mes-día | `2026-12-14` |
| descripcion | Qué cubre la rama, en pocas palabras | `agendamiento-calendario` |

Ejemplos:

```text
camila-p-2026-12-14-agendamiento-calendario
diego-m-2026-12-14-panel-lista-citas
sofia-r-2026-12-15-auth-login-admin
tomas-g-2026-12-16-avisos-correo-confirmacion
```

**Reglas del nombre:** todo en minúsculas, sin tildes ni espacios, palabras separadas por guiones y una sola tarea por rama.

Releases: `release/semana-01`, `release/semana-02`, y así.

## 3. Flujo completo

```mermaid
flowchart TD
    A[main] --> B[base-inicial]
    B --> C1[camila-p-fecha-agendamiento]
    B --> C2[diego-m-fecha-panel]
    B --> C3[sofia-r-fecha-auth]
    B --> C4[tomas-g-fecha-avisos]
    C1 --> R[release/semana-NN]
    C2 --> R
    C3 --> R
    C4 --> R
    R --> T{¿Todo funciona?}
    T -- Sí --> M[Unir a main]
    T -- No --> F[Corregir en el release]
    F --> S[Se sigue trabajando otras semanas sobre el mismo release]
    S --> T
    M --> N[Siguiente semana: nuevas ramas desde main o el último release]
```

### Paso a paso

1. **Semana 0:** se crea `base-inicial` con la estructura mínima y se sube a GitHub.
2. **Inicio de semana:** cada integrante crea su rama personal **desde `base-inicial`** (la primera semana) o desde la **versión más reciente de `main`** (las siguientes semanas), con el nombre del formato acordado.
3. **Durante la semana:** cada uno trabaja solo en su rama, hace commits chicos y los sube a diario.
4. **Fin de semana:** el responsable de release crea `release/semana-NN` y une en ella **todas** las ramas personales, una por una.
5. **Revisión:** entre los 4 prueban el release con la lista de la sección 6.
6. **Si todo funciona:** el release se une a `main`, se le pone una etiqueta de versión (por ejemplo `v0.1.0`) y se sube.
7. **Si hay errores:** **no se une a `main`.** Se corrigen en el mismo release con ramas de corrección y se repite la revisión. Se puede trabajar **otras semanas más** con ese release hasta que quede funcional.
8. Cuando pasa a `main`, se vuelve al paso 2.

### Qué pasa cuando el release tiene errores

| Situación | Qué se hace |
|---|---|
| Error pequeño | El responsable crea `nombre-i-fecha-fix-descripcion` desde el release, lo corrige y lo une de vuelta |
| Error en una funcionalidad | Su dueño crea una rama de corrección desde el release |
| Varias semanas con errores | El release de esa semana sigue abierto y las nuevas ramas parten desde él, no desde `main` |
| Todo corregido | Nueva revisión y, si funciona, se une a `main` |

## 4. SourceTree: acciones básicas

| Quiero… | En SourceTree |
|---|---|
| Descargar el repositorio | **File → Clone** y pegar la dirección de GitHub |
| Traer lo último de GitHub | Botón **Fetch** y luego **Pull** |
| Crear mi rama | Seleccionar la rama de origen, **Checkout**, luego botón **Branch** y escribir el nombre |
| Cambiar de rama | Doble clic sobre la rama en la barra lateral |
| Guardar mi trabajo | En **File Status**, marcar los archivos, escribir el mensaje y **Commit** |
| Subir mi rama | Botón **Push** y marcar la rama |
| Unir una rama al release | Hacer **Checkout** al release, clic derecho sobre la rama a unir y **Merge … into current branch** |
| Subir el release | **Push** estando en el release |
| Unir el release a main | **Checkout** a `main`, clic derecho sobre el release, **Merge** y **Push** |
| Marcar una versión | Clic derecho sobre el commit y **Tag** |

> Los nombres exactos de menús pueden variar según la versión de SourceTree.

## 5. Mensajes de commit

Formato: `tipo: qué se hizo`

| Tipo | Uso | Ejemplo |
|---|---|---|
| `feat` | Nueva función | `feat: agrega calendario de fechas` |
| `fix` | Corrección | `fix: corrige zona horaria en horas libres` |
| `docs` | Documentación | `docs: actualiza diccionario de datos` |
| `test` | Pruebas | `test: agrega caso de doble reserva` |
| `refactor` | Ordenar código sin cambiar su función | `refactor: separa funciones de Supabase` |
| `style` | Formato o estilos | `style: ajusta botones en celular` |

## 6. Lista de revisión del release

- [ ] El proyecto instala y arranca sin errores.
- [ ] Se puede agendar una cita de punta a punta.
- [ ] Dos reservas al mismo bloque no son posibles.
- [ ] Llega el correo de confirmación.
- [ ] Los recordatorios se programan y no se duplican.
- [ ] El panel muestra una cita nueva sin recargar.
- [ ] Cancelar y reagendar funciona y libera el bloque.
- [ ] No se puede entrar al panel sin sesión.
- [ ] Se ve bien en celular.
- [ ] No hay claves en el código ni archivos `.env` subidos.
- [ ] Los documentos afectados están actualizados.

## 7. Reglas del equipo

1. **Nadie sube directo a `main`.**
2. Una rama tiene una sola tarea; si la tarea cambia, se crea otra rama.
3. Antes de unir, traer los últimos cambios del release y resolver conflictos en tu rama.
4. Si cambias una tabla de la base de datos, avisa al grupo antes.
5. Los commits son pequeños y con mensaje claro.
6. Si hay un conflicto que no entiendes, pregunta antes de elegir un lado.
7. El responsable de release rota cada semana.
8. Un error en un release se corrige en el mismo release, no se esconde.

## 8. Resolver conflictos en SourceTree

1. Al unir aparece el aviso de conflicto y los archivos quedan marcados con un signo de advertencia.
2. En **File Status**, clic derecho sobre el archivo → **Resolve Conflicts** → **Launch External Merge Tool** (o abrirlo en el editor).
3. Revisar las partes entre `<<<<<<<`, `=======` y `>>>>>>>` y dejar la versión correcta, que puede ser una mezcla de las dos.
4. Guardar, marcar el archivo como resuelto y hacer commit.
5. Probar que todo sigue funcionando antes de subir.
