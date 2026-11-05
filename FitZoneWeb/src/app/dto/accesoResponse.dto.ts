export interface AccesoResponseDto {
  id: string;
  fechaHoraEntrada: string;
  fechaHoraSalida: string | null;
  resultado: boolean;
  motivoRechazo: string | null;
  bonificacionParkingAplicada: boolean;
  socioId: string;
}