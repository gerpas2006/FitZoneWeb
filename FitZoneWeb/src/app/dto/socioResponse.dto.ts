export class SocioResponseDto {
  id: string;
  dni: string;
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  fechaAlta: string;
  estado: string;
  planId: string;
  planNombre: string;

  constructor(
    id: string,
    dni: string,
    nombre: string,
    apellidos: string,
    email: string,
    telefono: string,
    fechaAlta: string,
    estado: string,
    planId: string,
    planNombre: string
  ) {
    this.id = id;
    this.dni = dni;
    this.nombre = nombre;
    this.apellidos = apellidos;
    this.email = email;
    this.telefono = telefono;
    this.fechaAlta = fechaAlta;
    this.estado = estado;
    this.planId = planId;
    this.planNombre = planNombre;
  }
}
