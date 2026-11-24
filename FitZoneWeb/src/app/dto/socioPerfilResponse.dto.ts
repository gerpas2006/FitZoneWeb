import { PlanResponseDto } from './planResponse.dto';

export interface SocioPerfilResponseDto {
	nombre: string;
	apellidos: string;
	dni: string;
	telefono: string;
	matricula: string;
	plan: PlanResponseDto;
	email: string;
}