import { Component, OnInit } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { SocioResponseDto } from '../../dto/socioResponse.dto';
import { SocioService } from '../../service/socio.service';
import { UsuarioService } from '../../service/usuario.service';

@Component({
  imports: [MenuRecepcion, AdminHeader],
  selector: 'app-socios-recepcion-page',
  styleUrl: './socios-recepcion-page.css',
  templateUrl: './socios-recepcion-page.html',
})
export class SociosRecepcionPage implements OnInit {


  listaSocios: SocioResponseDto[] = [];
  error: string | null = null;

  constructor(private readonly socioService: SocioService) {}

  ngOnInit(): void {
    this.getSocios();
  }


  getSocios(): void {
    this.socioService.getSocios().subscribe({
      next: (resp) => {
        this.listaSocios = resp;
      },
      error: (error: { status?: number; error?: { message?: string } }) => {
        this.error = error.status === 403
          ? 'Tu usuario no tiene permisos para consultar los socios.'
          : error.error?.message ?? 'No se ha podido cargar la lista de socios.';
      },
    });
  }
}
