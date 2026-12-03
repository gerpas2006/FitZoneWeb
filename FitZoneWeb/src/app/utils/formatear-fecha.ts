/**
 * Formatea una fecha que llega del backend al formato español dd/MM/yyyy (o dd/MM/yyyy HH:mm).
 *
 * Acepta los formatos en los que Spring Boot puede enviar LocalDate / LocalDateTime:
 *  - Texto ISO: "2026-03-15" o "2026-03-15T10:30:00" (con o sin milisegundos)
 *  - Array de Jackson: [2026, 3, 15] o [2026, 3, 15, 10, 30, 0]
 *
 * La fecha se lee a mano en lugar de usar `new Date("2026-03-15")`, porque así
 * JavaScript la interpreta en UTC y en algunas zonas horarias mostraría el día anterior.
 *
 * @param fecha Fecha tal y como llega de la API (puede ser null o undefined).
 * @param conHora Si es true, añade la hora en formato HH:mm (si la fecha la trae).
 * @returns La fecha formateada, o "-" si no hay fecha o no se puede interpretar.
 * @example formatearFecha('2026-03-15')                  // "15/03/2026"
 * @example formatearFecha('2026-03-15T10:30:00', true)   // "15/03/2026 10:30"
 * @example formatearFecha([2026, 3, 15, 10, 30], true)   // "15/03/2026 10:30"
 */
export function formatearFecha(
	fecha: string | number[] | null | undefined,
	conHora = false,
): string {
	if (!fecha) return '-';

	let partes: number[];

	if (Array.isArray(fecha)) {
		partes = fecha;
	} else {
		// Se extraen año, mes, día y, si existen, hora y minutos del texto ISO
		const coincidencia = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(fecha.trim());
		if (!coincidencia) return '-';
		partes = coincidencia.slice(1).filter((valor) => valor !== undefined).map(Number);
	}

	const [anio, mes, dia, hora, minutos] = partes;
	if (!anio || !mes || !dia) return '-';

	// padStart añade un 0 delante cuando el número tiene una sola cifra (3 -> "03")
	const dosCifras = (numero: number): string => String(numero).padStart(2, '0');
	const textoFecha = `${dosCifras(dia)}/${dosCifras(mes)}/${anio}`;

	if (conHora && hora !== undefined) {
		return `${textoFecha} ${dosCifras(hora)}:${dosCifras(minutos ?? 0)}`;
	}
	return textoFecha;
}
