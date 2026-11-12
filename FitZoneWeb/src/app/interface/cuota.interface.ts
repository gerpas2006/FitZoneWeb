export interface Cuota {
	id: string;
	mes: number;
	anio: number;
	importe: number;
	estadoCuota: string;
	fechaPago: string | null;
	socioId: string;
	dniSocio: string;
	planId: string;
}
