import { Component, OnInit, signal } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { SocioService } from '../../service/socio.service';
import { SocioResponseDto } from '../../dto/socioResponse.dto';

@Component({
  imports: [MenuRecepcion, AdminHeader],
  selector: 'app-socios-recepcion-page',
  styleUrl: './socios-recepcion-page.css',
  templateUrl: './socios-recepcion-page.html',
})
export class SociosRecepcionPage implements OnInit{

  listaSocios = signal<SocioResponseDto[]>([]);
  
  constructor(private socioService: SocioService) {}
  
  ngOnInit(): void {
    this.getSocios();
  }


  getSocios(): void {
    this.socioService.getSocios().subscribe(resp => {
      this.listaSocios.set(resp);
    });
  }
}
