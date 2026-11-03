import { Component } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';

@Component({
  imports: [MenuRecepcion, AdminHeader],
  selector: 'app-cuotas-recepcion-page',
  styleUrl: './cuotas-recepcion-page.css',
  templateUrl: './cuotas-recepcion-page.html',
})
export class CuotasRecepcionPage {}
