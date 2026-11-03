import { Component } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';

@Component({
  imports: [MenuSocio, AdminHeader],
  selector: 'app-ficha-socio-page',
  styleUrl: './ficha-socio-page.css',
  templateUrl: './ficha-socio-page.html',
})
export class FichaSocioPage {}
