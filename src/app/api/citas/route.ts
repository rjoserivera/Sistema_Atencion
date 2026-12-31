/**
 * POST /api/citas
 *
 * Crea una nueva cita en Supabase, creando o reutilizando el cliente.
 * Cumple RN01–RN03, RN08, RNF07 y RNF11:
 *   - Valida nombre, teléfono internacional, correo, fecha/hora y consentimiento (RN08).
 *   - Verifica horario de atención del día, bloque alineado y bloqueos (feriados).
 *   - Valida que la hora no sea pasada (RN02) y cumpla anticipación mínima de 2 h (RN03).
 *   - Almacena inicio/fin en UTC (RNF11) y retorna token_gestion generado por PostgreSQL.
 *   - Captura error 23505 del índice parcial citas_inicio_activa y responde 409
 *     con "Ese horario acaba de ser reservado".
 */

import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import {
  aHora,
  aInstanteUTC,
  aMinutos,
  conMayusculaInicial,
  diaSemana,
  esFechaValidaISO,
  esHoraValida,
  fechaLarga,
} from '@/lib/fechas';
import { enviarCorreoConfirmacion } from '@/lib/notificaciones/correo';
import { enviarWhatsAppConfirmacion } from '@/lib/notificaciones/whatsapp';
import {
  normalizarTelefonoInternacional,
  validarCorreoCliente,
  validarNombreCliente,
  validarTelefonoCliente,
} from '@/lib/validaciones';

/** RN03: anticipación mínima en minutos para reservar. */
const ANTICIPACION_MINIMA_MINUTOS = 120;

interface Body {
  nombre: string;
  telefono: string;
  correo: string;
  fecha: string;
  hora: string;
  aceptaAvisos: boolean;
}

type Errores = Partial<Record<keyof Body, string>>;

function validar(body: Partial<Body>): Errores {
  const e: Errores = {};

  const errNombre = validarNombreCliente(typeof body.nombre === 'string' ? body.nombre : '');
  if (errNombre) e.nombre = errNombre;

  const errTel = validarTelefonoCliente(typeof body.telefono === 'string' ? body.telefono : '');
  if (errTel) e.telefono = errTel;

  const errCorreo = validarCorreoCliente(typeof body.correo === 'string' ? body.correo : '');
  if (errCorreo) e.correo = errCorreo;

  if (typeof body.fecha !== 'string' || !esFechaValidaISO(body.fecha)) {
    e.fecha = 'Fecha inválida.';
  }

  if (typeof body.hora !== 'string' || !esHoraValida(body.hora)) {
    e.hora = 'Hora inválida.';
  }

  if (body.aceptaAvisos !== undefined && typeof body.aceptaAvisos !== 'boolean') {
    e.aceptaAvisos = 'El consentimiento de avisos debe ser verdadero o falso.';
  }

  return e;
}

export async function POST(req: NextRequest) {
  let body: Partial<Body>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'datos inválidos', detalle: {} }, { status: 400 });
  }

  const errores = validar(body);
  if (Object.keys(errores).length > 0) {
    return NextResponse.json({ error: 'datos inválidos', detalle: errores }, { status: 400 });
  }

  const nombre = (body.nombre as string).trim();
  const correo = (body.correo as string).trim().toLowerCase();
  const telefonoNormalizado = normalizarTelefonoInternacional(body.telefono as string);
  const fecha = body.fecha as string;
  const hora = body.hora as string;
  const aceptaAvisos = body.aceptaAvisos === true;

  if (!telefonoNormalizado) {
    return NextResponse.json(
      {
        error: 'datos inválidos',
        detalle: { telefono: 'Teléfono internacional inválido.' },
      },
      { status: 400 },
    );
  }

  try {
    const supabase = createAdminSupabaseClient();

    // 1. Verificar horario configurado del día y alineación del bloque (RN01)
    const dia = diaSemana(fecha);
    const { data: horario, error: errHorario } = await supabase
      .from('horarios')
      .select('hora_apertura, hora_cierre, duracion_minutos')
      .eq('dia_semana', dia)
      .maybeSingle();

    if (errHorario) throw errHorario;
    if (!horario) {
      return NextResponse.json(
        {
          error: 'No hay atención configurada para ese día.',
          detalle: { fecha: 'No hay atención ese día.' },
        },
        { status: 400 },
      );
    }

    const apertura = aMinutos(horario.hora_apertura);
    const cierre = aMinutos(horario.hora_cierre);
    const duracion: number = horario.duracion_minutos;
    const minutosHora = aMinutos(hora);

    const esBloqueValido =
      minutosHora >= apertura &&
      minutosHora + duracion <= cierre &&
      (minutosHora - apertura) % duracion === 0;

    if (!esBloqueValido) {
      return NextResponse.json(
        {
          error: 'El horario elegido no corresponde a un bloque válido de atención.',
          detalle: { hora: 'Horario fuera de los bloques de atención.' },
        },
        { status: 400 },
      );
    }

    // 2. Verificar que la fecha no esté bloqueada (feriados / vacaciones)
    const { data: bloqueo, error: errBloqueo } = await supabase
      .from('bloqueos')
      .select('motivo')
      .eq('fecha', fecha)
      .maybeSingle();

    if (errBloqueo) throw errBloqueo;
    if (bloqueo) {
      return NextResponse.json(
        {
          error: bloqueo.motivo
            ? `El día está bloqueado (${bloqueo.motivo}).`
            : 'El día seleccionado está bloqueado.',
        },
        { status: 409 },
      );
    }

    // 3. Convertir a UTC (RNF11) y validar RN02 / RN03
    const inicioUTC = aInstanteUTC(fecha, hora);
    const finUTC = new Date(inicioUTC.getTime() + duracion * 60_000);

    if (inicioUTC.getTime() - Date.now() < ANTICIPACION_MINIMA_MINUTOS * 60_000) {
      return NextResponse.json(
        {
          error: 'datos inválidos',
          detalle: { hora: 'Esa hora ya pasó o no cumple la anticipación mínima de 2 horas.' },
        },
        { status: 400 },
      );
    }

    // 4. Crear o reutilizar cliente por teléfono internacional
    const { data: clienteExistente, error: errBuscarCliente } = await supabase
      .from('clientes')
      .select('id')
      .eq('telefono', telefonoNormalizado)
      .maybeSingle();

    if (errBuscarCliente) throw errBuscarCliente;

    let clienteId: string;

    if (clienteExistente) {
      const { error: errActualizar } = await supabase
        .from('clientes')
        .update({ nombre, correo, acepta_avisos: aceptaAvisos })
        .eq('id', clienteExistente.id);

      if (errActualizar) throw errActualizar;
      clienteId = clienteExistente.id;
    } else {
      const { data: nuevoCliente, error: errCliente } = await supabase
        .from('clientes')
        .insert({
          nombre,
          telefono: telefonoNormalizado,
          correo,
          acepta_avisos: aceptaAvisos,
        })
        .select('id')
        .single();

      if (errCliente) {
        const esTelefonoDuplicado = (errCliente as { code?: string }).code === '23505';
        if (!esTelefonoDuplicado) throw errCliente;

        // En caso de carrera concurrente con el mismo teléfono, reutilizar fila existente
        const { data: clienteConcurrente, error: errRebuscar } = await supabase
          .from('clientes')
          .select('id')
          .eq('telefono', telefonoNormalizado)
          .single();

        if (errRebuscar) throw errRebuscar;
        clienteId = clienteConcurrente.id;
      } else {
        clienteId = nuevoCliente.id;
      }
    }

    // 5. Insertar la cita (PostgreSQL genera token_gestion y valida citas_inicio_activa)
    const { data: cita, error: errCita } = await supabase
      .from('citas')
      .insert({
        cliente_id: clienteId,
        inicio: inicioUTC.toISOString(),
        fin: finUTC.toISOString(),
        estado: 'confirmada',
      })
      .select('id, inicio, fin, token_gestion')
      .single();

    // 6. Control de doble reserva (código 23505 / índice citas_inicio_activa)
    if (errCita) {
      const esDuplicado =
        (errCita as { code?: string }).code === '23505' ||
        errCita.message?.includes('citas_inicio_activa');

      if (esDuplicado) {
        return NextResponse.json(
          { error: 'Ese horario acaba de ser reservado' },
          { status: 409 },
        );
      }
      throw errCita;
    }

    const horaFin = aHora(minutosHora + duracion);

    // 7. Enviar correo de confirmación (RF04) y registrar en notificaciones sin romper la reserva (RNF08)
    const origin = req.nextUrl?.origin || 'http://localhost:3000';
    const urlGestion = `${origin}/cita/${cita.token_gestion}`;
    const resultadoCorreo = await enviarCorreoConfirmacion({
      para: correo,
      nombreCliente: nombre,
      fechaLegible: conMayusculaInicial(fechaLarga(fecha)),
      horaInicio: hora,
      horaFin,
      urlGestion,
    });

    const { error: errNotificacion } = await supabase
      .from('notificaciones')
      .upsert(
        {
          cita_id: cita.id,
          tipo: 'confirmacion',
          canal: 'correo',
          estado: resultadoCorreo.estado,
          detalle_error: resultadoCorreo.detalleError,
          enviada_en: resultadoCorreo.enviadaEn,
        },
        { onConflict: 'cita_id,tipo,canal' },
      );

    if (errNotificacion) {
      console.error('[POST /api/citas] Error registrando notificación correo:', errNotificacion);
    }

    // 8. Enviar WhatsApp de confirmación (RF05) solo si el cliente acepta avisos (RN08)
    let resultadoWhatsApp = null;
    if (aceptaAvisos) {
      resultadoWhatsApp = await enviarWhatsAppConfirmacion({
        telefono: telefonoNormalizado,
        nombreCliente: nombre,
        fechaLegible: conMayusculaInicial(fechaLarga(fecha)),
        horaInicio: hora,
        horaFin,
        urlGestion,
      });

      const { error: errNotifWa } = await supabase
        .from('notificaciones')
        .upsert(
          {
            cita_id: cita.id,
            tipo: 'confirmacion',
            canal: 'whatsapp',
            estado: resultadoWhatsApp.estado,
            detalle_error: resultadoWhatsApp.detalleError,
            enviada_en: resultadoWhatsApp.enviadaEn,
          },
          { onConflict: 'cita_id,tipo,canal' },
        );

      if (errNotifWa) {
        console.error('[POST /api/citas] Error registrando notificación whatsapp:', errNotifWa);
      }
    }

    return NextResponse.json(
      {
        cita: {
          id: cita.id,
          inicio: cita.inicio,
          fin: cita.fin,
          horaInicio: hora,
          horaFin,
          token_gestion: cita.token_gestion,
          fecha,
        },
        cliente: { id: clienteId },
        notificaciones: [
          { canal: 'correo', tipo: 'confirmacion', estado: resultadoCorreo.estado },
          ...(resultadoWhatsApp
            ? [{ canal: 'whatsapp', tipo: 'confirmacion', estado: resultadoWhatsApp.estado }]
            : []),
        ],
      },
      { status: 201 },
    );
  } catch (err) {
    console.error('[POST /api/citas]', err);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
}
