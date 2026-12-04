import { Component, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-menu-socio',
  styleUrl: './menu-socio.css',
  templateUrl: './menu-socio.html',
})
export class MenuSocio {
  // En pantallas pequeñas el menú empieza cerrado para no tapar el contenido
  isCollapsed = isPlatformBrowser(inject(PLATFORM_ID)) && window.innerWidth <= 768;

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }
}
