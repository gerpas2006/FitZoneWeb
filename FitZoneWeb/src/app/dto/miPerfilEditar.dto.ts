/** Datos que el socio puede cambiar de su propio perfil (PUT /socio/mi-perfil). */
export interface MiPerfilEditarDto {
	nombre: string;
	apellidos: string;
	email: string;
	telefono: string;
	matricula: string;
}
