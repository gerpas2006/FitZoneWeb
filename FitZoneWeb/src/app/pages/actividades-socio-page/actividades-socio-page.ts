import { Component } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';

@Component({
  imports: [MenuSocio, AdminHeader],
  selector: 'app-actividades-socio-page',
  styleUrl: './actividades-socio-page.css',
  templateUrl: './actividades-socio-page.html',
})
export class ActividadesSocioPage {}
