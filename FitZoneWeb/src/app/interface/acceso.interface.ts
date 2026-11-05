export interface Acceso {
  id: string;
  fechaHoraEntrada: string;
  fechaHoraSalida: string | null;
  resultado: boolean;
  motivoRechazo: string | null;
  bonificacionParkingAplicada: boolean;
  socio: string;
}