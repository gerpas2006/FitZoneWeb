import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-menu-recepcion',
  styleUrl: './menu-recepcion.css',
  templateUrl: './menu-recepcion.html',
})
export class MenuRecepcion {
  isCollapsed = false;

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }
}
