import type { RegisterSocioRequest, RegisterUsuarioRequest } from '../service/usuario.service';
import { LONGITUD_MINIMA_PASSWORD, esObligatorioRelleno, validarPassword } from '../utils/validaciones';

/** Campos del formulario que pertenecen a cualquier usuario. */
export type CampoUsuario = 'nombre' | 'apellidos' | 'username' | 'password' | 'verifyPassword';

/** Datos necesarios para construir un Usuario. */
export interface DatosUsuario {
	nombre: string;
	apellidos: string;
	username: string;
	password: string;
	verifyPassword: string;
}

/**
 * Usuario de la aplicación (clase base de la jerarquía).
 *
 * Contiene los datos que tiene cualquier persona que entra en FitZone:
 * nombre, apellidos y credenciales. En el backend un socio se crea a partir de
 * estos mismos datos de usuario más los suyos propios, por eso Socio hereda de Usuario.
 *
 * Métodos polimórficos (Socio los sobrescribe):
 * - validar(): cada tipo comprueba sus propios campos.
 * - toRequest(): cada tipo genera el JSON que espera su endpoint.
 * - endpointRegistro(): cada tipo se registra en una URL distinta.
 * - requierePassword(): si la contraseña la escribe quien registra o la genera el servidor.
 * - mensajeRegistro(): texto que se muestra al registrarlo.
 */
export class Usuario {
	// Datos personales: protected para que las subclases puedan leerlos
	protected readonly nombre: string;
	protected readonly apellidos: string;
	protected readonly username: string;
	// Credenciales: private, nadie fuera de esta clase puede leer la contraseña
	private readonly _password: string;
	private readonly _verifyPassword: string;

	constructor(datos: DatosUsuario) {
		// Se limpian los espacios sobrantes al crear el objeto
		this.nombre = datos.nombre.trim();
		this.apellidos = datos.apellidos.trim();
		this.username = datos.username.trim();
		this._password = datos.password;
		this._verifyPassword = datos.verifyPassword;
	}

	/** Nombre y apellidos juntos. */
	get nombreCompleto(): string {
		return `${this.nombre} ${this.apellidos}`;
	}

	/**
	 * Valida los datos comunes a todos los usuarios.
	 * Las subclases lo amplían llamando a super.validar().
	 * @returns Un mensaje por cada campo incorrecto (vacío si todo está bien).
	 */
	validar(): Partial<Record<string, string>> {
		const errores: Partial<Record<CampoUsuario, string>> = {};
		if (!esObligatorioRelleno(this.nombre)) errores.nombre = 'El nombre es obligatorio.';
		if (!esObligatorioRelleno(this.apellidos)) errores.apellidos = 'Los apellidos son obligatorios.';
		if (this.username.length < 4) errores.username = 'El usuario debe tener al menos 4 caracteres.';
		// La contraseña solo se valida si este tipo de usuario la necesita (polimorfismo)
		if (this.requierePassword()) {
			if (!validarPassword(this._password)) {
				errores.password = `La contraseña debe tener al menos ${LONGITUD_MINIMA_PASSWORD} caracteres.`;
			}
			if (!this._verifyPassword || this._verifyPassword !== this._password) {
				errores.verifyPassword = 'Las contraseñas no coinciden.';
			}
		}
		return errores;
	}

	/**
	 * true si quien registra escribe la contraseña en el formulario.
	 * Un usuario de recepción sí; un socio no (Socio lo sobrescribe).
	 */
	requierePassword(): boolean {
		return true;
	}

	/** true si no hay ningún error de validación. */
	esValido(): boolean {
		return Object.keys(this.validar()).length === 0;
	}

	/** Datos comunes a cualquier registro (los reutilizan Usuario y Socio en toRequest). */
	protected datosComunes(): Pick<RegisterUsuarioRequest, 'nombre' | 'apellidos' | 'username'> {
		return { nombre: this.nombre, apellidos: this.apellidos, username: this.username };
	}

	/**
	 * Convierte el objeto al JSON que espera la API (POST /auth/register/usuario).
	 * Mismos nombres de campo que el record RegisterUsuarioRequest del backend.
	 * El tipo de retorno admite también el JSON de socio porque Socio sobrescribe este método.
	 */
	toRequest(): RegisterUsuarioRequest | RegisterSocioRequest {
		return {
			...this.datosComunes(),
			password: this._password,
			verifyPassword: this._verifyPassword,
		};
	}

	/** Parte final de la URL de registro de este tipo de usuario. */
	endpointRegistro(): string {
		return 'register/usuario';
	}

	/** Mensaje que se muestra cuando el registro termina bien. */
	mensajeRegistro(): string {
		return `Usuario de recepción ${this.username} creado correctamente.`;
	}
}
