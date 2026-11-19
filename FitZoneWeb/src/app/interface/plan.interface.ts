import { Cuota } from './cuota.interface';
import { Socio } from './socio.ibterface';

export interface PlanInterface {
	id: string;
	nombre: string;
	precioMensual: number;
	inluyeClases: boolean;
	tipoPlan: string;
	socios: Socio[];
	cuotas: Cuota[];
}