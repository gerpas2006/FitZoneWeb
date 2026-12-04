import type { RegisterSocioRequest } from '../service/usuario.service';
import {
	esObligatorioRelleno,
	validarDni,
	validarEmail,
	validarMatricula,
	validarTelefono,
} from '../utils/validaciones';
import { type CampoUsuario, type DatosUsuario, Usuario } from './usuario';

/** Campos propios del socio (además de los del usuario). */
export type CampoSocio = CampoUsuario | 'dni' | 'email' | 'telefono' | 'matricula' | 'planId';

/** Datos necesarios para construir un Socio: los del usuario más los suyos. */
export interface DatosSocio extends DatosUsuario {
	dni: string;
	email: string;
	telefono: string;
	matricula: string;
	planId: string;
}

/**
 * Socio del gimnasio: HEREDA de Usuario.
 *
 * Al dar de alta un socio, el backend crea primero su usuario (nombre, apellidos,
 * username y contraseña) y después le añade los datos de socio. Aquí se refleja igual:
 * Socio recibe los datos de usuario a través de super() y añade DNI, email, teléfono,
 * matrícula y plan.
 *
 * Polimorfismo: sobrescribe validar(), toRequest(), endpointRegistro(), mensajeRegistro()
 * y requierePassword(): al socio no se le escribe contraseña, el backend genera una
 * aleatoria y se la envía a su email.
 * El formulario y el servicio trabajan con un `Usuario` y no necesitan saber si es un socio:
 * cada objeto se valida y se registra a su manera.
 */
export class Socio extends Usuario {
	private readonly _dni: string;
	private readonly _email: string;
	private readonly _telefono: string;
	/** null si el socio no tiene coche (la matrícula es opcional). */
	private readonly _matricula: string | null;
	private readonly _planId: string;

	constructor(datos: DatosSocio) {
		// super() construye la parte de Usuario con los datos comunes
		super(datos);
		// Se normalizan los datos: DNI y matrícula en mayúsculas, sin espacios ni guiones
		this._dni = datos.dni.trim().toUpperCase();
		this._email = datos.email.trim();
		this._telefono = datos.telefono.replace(/\s/g, '');
		this._matricula = datos.matricula.replace(/[\s-]/g, '').toUpperCase() || null;
		this._planId = datos.planId;
	}

	get dni(): string {
		return this._dni;
	}

	/**
	 * Valida los datos de usuario (super.validar()) y después los propios del socio.
	 * @returns Un mensaje por cada campo incorrecto.
	 */
	override validar(): Partial<Record<string, string>> {
		const errores: Partial<Record<CampoSocio, string>> = { ...super.validar() };
		if (!validarDni(this._dni)) errores.dni = 'DNI no válido: 8 números y la letra correcta.';
		if (!validarEmail(this._email)) errores.email = 'Introduce un correo válido.';
		if (!validarTelefono(this._telefono)) errores.telefono = 'Debe tener 9 cifras y empezar por 6, 7, 8 o 9.';
		if (this._matricula && !validarMatricula(this._matricula)) errores.matricula = 'Formato 1234BCD.';
		if (!esObligatorioRelleno(this._planId)) errores.planId = 'Selecciona un plan.';
		return errores;
	}

	/** El socio no escribe contraseña: la genera el servidor y se la envía por correo. */
	override requierePassword(): boolean {
		return false;
	}

	/**
	 * JSON para POST /auth/register/socio: los datos comunes del usuario (sin contraseña)
	 * más los del socio. Mismos nombres que el record RegisterSocioRequest del backend.
	 */
	override toRequest(): RegisterSocioRequest {
		return {
			...this.datosComunes(),
			dni: this._dni,
			email: this._email,
			telefono: this._telefono,
			matricula: this._matricula,
			planId: this._planId,
		};
	}

	override endpointRegistro(): string {
		return 'register/socio';
	}

	override mensajeRegistro(): string {
		return `Socio ${this.nombreCompleto} (${this._dni}) registrado. Se ha enviado su contraseña a ${this._email}.`;
	}
}
