export interface CuotaResponseDto {
	id: string;
	mes: number;
	anio: number;
	importe: number;
	estadoCuota: string;
	fechaPago: string | null;
	socioId: string;
	dniSocio: string;
	planId: string;
    nombreSocio: string;
    apellidoSocio: string;
    nombrePlan: string;
}
