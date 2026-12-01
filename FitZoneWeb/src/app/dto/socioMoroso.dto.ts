export interface CuotaPendienteDto {
	mes: number;
	anio: number;
}

export interface SocioMorosoResponseDto {
	id: string;
	dni: string;
	nombre: string;
	apellidos: string;
	email: string;
	telefono: string;
	fechaAlta: string;
	estado: string;
	planId: string;
	cuotasPendientes: number;
	mesesPendientes: CuotaPendienteDto[];
}
