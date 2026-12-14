/**
 * Configuración de PRODUCCIÓN (se usa con `ng build`).
 * Cambia apiUrl por la dirección donde esté desplegada la API de Spring Boot.
 */
export const environment = {
	production: true,
	/** URL base de la API REST (sin barra final). */
	apiUrl: 'http://localhost:8082/api/v1',
};
