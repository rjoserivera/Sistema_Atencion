# Desarrollo C · Diagramas UML

Diagramas de la funcionalidad **C**. Los de la Etapa 1 muestran el código con datos ficticios; los de la Etapa 2 muestran la conexión real con Supabase.

| N.º | Diagrama | Qué muestra |
|---|---|---|
| 1 | Componentes | Organización de piezas de M04 y M06 |
| 2 | Clases | Tipos de datos y funciones principales |
| 3 | Estados | Ciclo de vida de una cita (desde la perspectiva de C) |
| 4 | Secuencia · M04 Cancelar | Flujo cliente cancela por token |
| 5 | Secuencia · M04 Reagendar | Flujo cliente reagenda por token |
| 6 | Secuencia · Login admin | Flujo de autenticación con Supabase Auth |
| 7 | Secuencia · Acción admin | Flujo admin marca atendida / cancela / reagenda desde panel |

> Los diagramas usan Mermaid. Los diagramas generales del proyecto están en [03](../03-casos-de-uso.md), [04](../04-diagrama-de-flujo.md), [05](../05-modelo-datos.md) y [06](../06-arquitectura.md).

---

## 1. Diagrama de componentes

```mermaid
flowchart TB
    subgraph Token["src/app/(cliente)/cita/[token]"]
        PageToken["page.tsx\nServer Component"]
    end

    subgraph Admin["src/app/admin"]
        PageLogin["login/page.tsx"]
        PagePanel["panel/page.tsx\nServer Component\ncarga citas reales"]
    end

    subgraph GestionComp["src/components/gestion"]
        GCC["GestionCitaClient\nM04"]
        LAF["LoginAdminForm\nM05"]
        AAG["AdminAuthGuard\nverifica sesión"]
    end

    subgraph AdminComp["src/components/admin"]
        APC["AdminPanelClient\nM06"]
    end

    subgraph API["Endpoints"]
        TokenAPI["GET/DELETE/PATCH\n/api/citas/[token]"]
        AdminCitasAPI["PATCH\n/api/admin/citas/[id]"]
        HorariosAPI["GET/PUT\n/api/admin/horarios"]
        BloqueosAPI["GET/POST/DELETE\n/api/admin/bloqueos"]
    end

    subgraph LibSupabase["src/lib/supabase"]
        SC["server.ts\nSSR + cookies"]
        AC["admin.ts\nservice role"]
        AA["auth-admin.ts\nverificarAdminAuth"]
    end

    MW["src/middleware.ts\nprotege /admin/*"]

    PageToken --> GCC
    PageLogin --> LAF
    PagePanel --> APC
    LAF --> AAG
    GCC --> TokenAPI
    APC --> AdminCitasAPI
    TokenAPI --> SC
    AdminCitasAPI --> AA
    AA --> SC
    AA --> AC
    HorariosAPI --> AA
    BloqueosAPI --> AA
    MW --> SC
```

---

## 2. Diagrama de clases

```mermaid
classDiagram
    class CitaConCliente {
        +id: string
        +cliente_id: string
        +inicio: string
        +fin: string
        +estado: EstadoCita
        +token_gestion: string
        +creada_en: string
        +cliente: Cliente
    }

    class Cliente {
        +id: string
        +nombre: string
        +telefono: string
        +correo: string
        +acepta_avisos: boolean
    }

    class CitaPanelItem {
        +id: string
        +cliente_id: string
        +inicio: string
        +fin: string
        +estado: EstadoCita
        +cliente: Cliente
        +notificaciones: Notificacion[]
    }

    class Notificacion {
        +id: string
        +cita_id: string
        +tipo: TipoNotificacion
        +canal: CanalNotificacion
        +estado: EstadoNotificacion
        +detalle_error: string | null
        +enviada_en: string | null
    }

    class Horario {
        +id: string
        +dia_semana: number
        +hora_apertura: string
        +hora_cierre: string
        +duracion_minutos: number
    }

    class Bloqueo {
        +id: string
        +fecha: string
        +motivo: string | null
    }

    class verificarAdminAuth {
        +(): Promise
    }

    CitaConCliente --> Cliente
    CitaPanelItem --> Cliente
    CitaPanelItem --> Notificacion
```

---

## 3. Diagrama de estados de una cita (perspectiva C)

```mermaid
stateDiagram-v2
    [*] --> confirmada : POST /api/citas (A)

    confirmada --> cancelada : Cliente cancela por token\n(CU03, RN07 ok)
    confirmada --> cancelada : Admin cancela desde panel\n(CU07, sin RN07)
    confirmada --> confirmada : Cliente reagenda por token\n(CU04, nueva hora válida)
    confirmada --> atendida : Admin marca atendida\n(CU07)

    cancelada --> [*]
    atendida --> [*]

    confirmada --> confirmada : Acción bloqueada por RN07\n(faltan < 2 h)
```

---

## 4. Secuencia · M04 Cancelar por token

```mermaid
sequenceDiagram
    actor Cliente
    participant GCC as GestionCitaClient
    participant API as DELETE /api/citas/[token]
    participant DB as Supabase

    Cliente->>GCC: Abre /cita/[token]
    GCC->>API: GET /api/citas/[token]
    API->>DB: SELECT citas JOIN clientes WHERE token_gestion = ?
    DB-->>API: { cita, cliente }
    API-->>GCC: 200 { cita, cliente }
    GCC-->>Cliente: Muestra resumen + botones

    Cliente->>GCC: Pulsa Cancelar → confirma modal
    GCC->>API: DELETE /api/citas/[token]
    API->>DB: Verifica RN07 (inicio - now > 2h)
    alt RN07 ok
        API->>DB: UPDATE citas SET estado='cancelada'
        DB-->>API: ok
        API-->>GCC: 200 { mensaje: 'Cita cancelada' }
        GCC-->>Cliente: Muestra confirmación de éxito
    else Faltan < 2 h
        API-->>GCC: 409 { error: 'RN07', mensaje: '...' }
        GCC-->>Cliente: Muestra aviso de restricción
    end
```

---

## 5. Secuencia · M04 Reagendar por token

```mermaid
sequenceDiagram
    actor Cliente
    participant GCC as GestionCitaClient
    participant API as PATCH /api/citas/[token]
    participant DB as Supabase

    Cliente->>GCC: Elige nueva fecha y hora
    GCC->>API: PATCH /api/citas/[token] { fecha, hora }
    API->>DB: Verifica RN07 sobre cita actual
    alt RN07 ok
        API->>DB: Verifica que nueva hora esté libre
        alt Hora libre
            API->>DB: UPDATE citas SET inicio=?, fin=?
            DB-->>API: ok
            API-->>GCC: 200 { cita actualizada }
            GCC-->>Cliente: Muestra nueva hora
        else Hora ocupada (23505)
            API-->>GCC: 409 { error: 'hora ocupada' }
            GCC-->>Cliente: Pide elegir otra hora
        end
    else Faltan < 2 h
        API-->>GCC: 409 { error: 'RN07' }
        GCC-->>Cliente: Muestra aviso de restricción
    end
```

---

## 6. Secuencia · Login admin

```mermaid
sequenceDiagram
    actor Admin
    participant LAF as LoginAdminForm
    participant SB as Supabase Auth
    participant MW as Middleware Next.js

    Admin->>LAF: Ingresa correo + contraseña
    LAF->>SB: signInWithPassword({ email, password })
    alt Credenciales correctas
        SB-->>LAF: { session }
        LAF-->>Admin: Redirige a /admin/panel
        Note over MW: Cookie de sesión establecida
    else Credenciales incorrectas
        SB-->>LAF: { error }
        LAF-->>Admin: "Correo o contraseña incorrectos."
    end

    Admin->>MW: GET /admin/panel
    MW->>SB: getUser() con cookie
    alt Sesión válida
        MW-->>Admin: Renderiza /admin/panel
    else Sin sesión
        MW-->>Admin: Redirige a /admin/login
    end
```

---

## 7. Secuencia · Acción admin desde panel

```mermaid
sequenceDiagram
    actor Admin
    participant APC as AdminPanelClient
    participant API as PATCH /api/admin/citas/[id]
    participant AA as verificarAdminAuth
    participant DB as Supabase

    Admin->>APC: Pulsa Cancelar / Atendida / Reagendar
    APC->>API: PATCH /api/admin/citas/[id] { accion, fecha?, hora? }
    API->>AA: verificarAdminAuth()
    AA->>DB: getUser() con cookie SSR
    alt Sesión activa
        AA-->>API: { user }
        API->>DB: UPDATE citas (service role, sin RLS)
        DB-->>API: ok
        API-->>APC: 200 { cita actualizada }
        APC-->>Admin: Aviso de éxito, contadores actualizados
    else Sin sesión
        AA-->>API: { error: NextResponse 401 }
        API-->>APC: 401
        APC-->>Admin: "Sin autorización"
    end
```
