/**
 * Funciones propias de validación en cliente.
 *
 * Se comprueban los datos de los formularios antes de enviarlos a la API para
 * avisar al usuario al momento, sin esperar la respuesta del servidor.
 * El servidor vuelve a validar los datos; esto solo mejora la experiencia de uso.
 */

/** Letras de control del DNI/NIE, ordenadas según el resto de dividir el número entre 23. */
const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';

/** Longitud mínima de la contraseña (la misma que pide el formulario de registro). */
export const LONGITUD_MINIMA_PASSWORD = 8;

/**
 * Valida un DNI o NIE español comprobando el formato y la letra de control.
 * @param valor DNI (12345678Z) o NIE (X1234567L). Admite minúsculas y espacios alrededor.
 * @returns true si el documento es válido.
 * @example validarDni('12345678Z') // true
 * @example validarDni('12345678A') // false (la letra no corresponde)
 */
export function validarDni(valor: string): boolean {
	const dni = valor.trim().toUpperCase();
	if (!/^[XYZ]?\d{7,8}[A-Z]$/.test(dni)) return false;

	// En el NIE la letra inicial se sustituye por un número (X=0, Y=1, Z=2)
	const numeroTexto = dni
		.slice(0, -1)
		.replace('X', '0')
		.replace('Y', '1')
		.replace('Z', '2');
	const numero = Number.parseInt(numeroTexto, 10);

	return LETRAS_DNI.charAt(numero % 23) === dni.slice(-1);
}

/**
 * Valida el formato básico de un correo electrónico.
 * @param valor Correo electrónico.
 * @returns true si tiene la forma usuario@dominio.ext.
 */
export function validarEmail(valor: string): boolean {
	return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim());
}

/**
 * Valida un teléfono español de 9 cifras que empiece por 6, 7, 8 o 9.
 * @param valor Teléfono; se ignoran los espacios y el prefijo +34.
 * @returns true si el teléfono es válido.
 */
export function validarTelefono(valor: string): boolean {
	const telefono = valor.replace(/\s/g, '').replace(/^\+34/, '');
	return /^[6-9]\d{8}$/.test(telefono);
}

/**
 * Valida una matrícula española actual: 4 números y 3 consonantes (sin vocales, Ñ ni Q).
 * @param valor Matrícula, por ejemplo "1234 BCD" o "1234-bcd".
 * @returns true si el formato es válido.
 */
export function validarMatricula(valor: string): boolean {
	const matricula = valor.replace(/[\s-]/g, '').toUpperCase();
	return /^\d{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$/.test(matricula);
}

/**
 * Comprueba que la contraseña tiene la longitud mínima.
 * @param valor Contraseña escrita por el usuario.
 * @returns true si la contraseña es válida.
 */
export function validarPassword(valor: string): boolean {
	return valor.length >= LONGITUD_MINIMA_PASSWORD;
}

/**
 * Indica si un campo obligatorio tiene contenido (ignorando los espacios).
 * @param valor Texto del campo.
 * @returns true si el campo no está vacío.
 */
export function esObligatorioRelleno(valor: string | null | undefined): boolean {
	return !!valor && valor.trim().length > 0;
}
