/**
 * Configuración de DESARROLLO (se usa con `ng serve`).
 * Angular sustituye environment.ts por este archivo gracias a "fileReplacements" en angular.json.
 */
export const environment = {
	production: false,
	/** URL base de la API REST en local (sin barra final). */
	apiUrl: '/api/v1', // TEMPORAL ngrok (original: 'http://localhost:8080/api/v1')
};
