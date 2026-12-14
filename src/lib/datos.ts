export const RUTA_AGENDAR = "/reservar";
export const RUTA_ADMIN = "/admin/login";

export interface BloqueHorario {
  hora: string;
  ocupada: boolean;
}

export interface DiaAgenda {
  id: string;
  etiqueta: string;
  fechaLarga: string;
  bloques: BloqueHorario[];
}

export const DIAS_AGENDA: DiaAgenda[] = [
  {
    id: "lun-14",
    etiqueta: "Lun 14",
    fechaLarga: "Lunes 14 de diciembre · Bloques de 30 min",
    bloques: [
      { hora: "09:00", ocupada: false },
      { hora: "09:30", ocupada: true },
      { hora: "10:00", ocupada: false },
      { hora: "10:30", ocupada: true },
      { hora: "11:00", ocupada: false },
      { hora: "11:30", ocupada: false },
      { hora: "12:00", ocupada: true },
      { hora: "12:30", ocupada: false },
    ],
  },
  {
    id: "mar-15",
    etiqueta: "Mar 15",
    fechaLarga: "Martes 15 de diciembre · Bloques de 30 min",
    bloques: [
      { hora: "09:00", ocupada: true },
      { hora: "09:30", ocupada: true },
      { hora: "10:00", ocupada: false },
      { hora: "10:30", ocupada: false },
      { hora: "11:00", ocupada: true },
      { hora: "11:30", ocupada: false },
      { hora: "12:00", ocupada: false },
      { hora: "12:30", ocupada: false },
    ],
  },
  {
    id: "mie-16",
    etiqueta: "Mié 16",
    fechaLarga: "Miércoles 16 de diciembre · Bloques de 30 min",
    bloques: [
      { hora: "09:00", ocupada: false },
      { hora: "09:30", ocupada: false },
      { hora: "10:00", ocupada: true },
      { hora: "10:30", ocupada: true },
      { hora: "11:00", ocupada: false },
      { hora: "11:30", ocupada: true },
      { hora: "12:00", ocupada: false },
      { hora: "12:30", ocupada: false },
    ],
  },
];
