export interface Socio {
	id: string;
	dni: string;
	nombre: string;
	apellidos: string;
	email: string;
	telefono: string;
	fechaAlta: string;
	matricula: string;
	estado: string;
	plan: unknown;
	cuotas: unknown[];
	accesos: unknown[];
	reservas: unknown[];
}
