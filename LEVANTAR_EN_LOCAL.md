# 🚀 Guía para levantar el proyecto en local

Esta guía explica cómo clonar, configurar y ejecutar el proyecto en tu computador, cómo está conectado a la base de datos y qué reglas de seguridad debes respetar con Git.

---

## 1. ¿Dónde está conectado el proyecto?

Aunque la aplicación web corre en tu computador (`http://localhost:3000`), la base de datos **no corre en local** (ni en MySQL/XAMPP): está alojada en la nube en **Supabase (PostgreSQL)**.

* **Next.js (App Router)** ejecuta tanto la interfaz (`src/app/`) como los endpoints de API del servidor (`src/app/api/`).
* **Supabase Cloud** provee la base de datos PostgreSQL (tablas `clientes`, `citas`, `notificaciones`, `horarios`, `bloqueos`), autenticación (`Supabase Auth`) y suscripciones en vivo (`Supabase Realtime`).
* La conexión se realiza mediante las variables de entorno en `.env.local`:
  * [src/lib/supabase/client.ts](src/lib/supabase/client.ts): cliente público para navegador usando `NEXT_PUBLIC_SUPABASE_ANON_KEY` (limitado por políticas **RLS**).
  * [src/lib/supabase/admin.ts](src/lib/supabase/admin.ts): cliente privilegiado **solo servidor** usando `SUPABASE_SERVICE_ROLE_KEY` (salta RLS y nunca se expone al navegador).

---

## 2. Pasos para levantar el proyecto en tu PC

**Requisitos previos:** Node.js 20 o superior y Git (o SourceTree).

1. **Clonar el repositorio y ubicarse en la rama base:**
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd Sistema_Atencion
   git checkout base-inicial
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Crear tu archivo de variables de entorno local:**
   ```bash
   # En PowerShell (Windows):
   Copy-Item .env.example .env.local

   # En Git Bash / Mac / Linux:
   cp .env.example .env.local
   ```

4. **Completar las claves de Supabase en `.env.local`:**
   Pide al responsable del proyecto (por canal interno privado, **nunca por GitHub**) los 3 valores para rellenar:
   * `NEXT_PUBLIC_SUPABASE_URL`
   * `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   * `SUPABASE_SERVICE_ROLE_KEY`

   *(Las variables de Twilio, Resend y `CRON_SECRET` pueden quedar vacías hasta el Nivel 6).*

5. **Levantar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

6. **Verificar antes de hacer commit:**
   ```bash
   npx tsc --noEmit
   npm run lint
   git status
   ```

---

## 3. Reglas obligatorias de `.env.local` y `.gitignore`

Para evitar filtraciones de credenciales o basura en el repositorio:

* **No subas ni expongas `.env.local`:** el archivo `.gitignore` ya incluye `.env*` y `!.env.example`. **No borres ni quites esa regla de `.gitignore`**, ni uses `git add -f .env.local`.
* **No edites `.env.example` con claves reales:** ese archivo es solo una plantilla con nombres de variables vacías.
* **No importes `src/lib/supabase/admin.ts` en componentes `'use client'`:** `SUPABASE_SERVICE_ROLE_KEY` solo puede usarse en Route Handlers (`src/app/api/`), Server Actions o Server Components.
* **Si creas archivos que no deben ir a Git** (notas personales, scripts de prueba, dumps, capturas, logs o configuraciones locales), **agrégalos en `.gitignore`** antes de hacer `git add` y revisa siempre `git status` antes de cada commit.
