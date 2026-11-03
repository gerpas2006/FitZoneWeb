import { Component } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';

@Component({
  imports: [MenuRecepcion, AdminHeader],
  selector: 'app-socios-recepcion-page',
  styleUrl: './socios-recepcion-page.css',
  templateUrl: './socios-recepcion-page.html',
})
export class SociosRecepcionPage {}
