import { Component } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';

@Component({
  imports: [MenuSocio, AdminHeader],
  selector: 'app-reservas-socio-page',
  styleUrl: './reservas-socio-page.css',
  templateUrl: './reservas-socio-page.html',
})
export class ReservasSocioPage {}
