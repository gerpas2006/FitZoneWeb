export interface Socio {
  id: string;
  dni: string;
  email: string;
  telefono: string;
  fechaAlta: string;
  matricula: string;
  estado: string;
  plan: {
    id: string;
  };
  cuotas: unknown[];
  accesos: unknown[];
  reservas: unknown[];
  usuario: unknown;
}
