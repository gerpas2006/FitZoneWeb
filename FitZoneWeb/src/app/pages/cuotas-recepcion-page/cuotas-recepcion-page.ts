import { Component, signal } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { CuotaResponseDto } from '../../dto/cuotaResponse.dto';
import { CuotaService } from '../../service/cuota.service';

@Component({
  imports: [MenuRecepcion, AdminHeader],
  selector: 'app-cuotas-recepcion-page',
  styleUrl: './cuotas-recepcion-page.css',
  templateUrl: './cuotas-recepcion-page.html',
})
export class CuotasRecepcionPage {

  cuotas = signal<CuotaResponseDto[]> ([]);


  constructor(private cuotaService: CuotaService) {}

  ngOnInit(): void {
    this.getCuotas();
  }


  getCuotas(): void {
    this.cuotaService.listarTodasLasCuotas().subscribe(resp => {
      this.cuotas.set(resp);
    });
  }

  buscarCuota(nombreSocio: string): void {
    const nombre = nombreSocio.trim().normalize('NFC');

    if (!nombre) {
      this.getCuotas();
      return;
    }

    this.cuotaService.buscarCuotaSocio(nombre).subscribe({
      next: resp => this.cuotas.set(resp),
      error: error => {
        if (error.status === 404) {
          this.cuotas.set([]);
        }
      },
    });
  }

  


}
