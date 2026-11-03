import { Component } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';

@Component({
  imports: [MenuSocio, AdminHeader],
  selector: 'app-cuotas-socio-page',
  styleUrl: './cuotas-socio-page.css',
  templateUrl: './cuotas-socio-page.html',
})
export class CuotasSocioPage {}
