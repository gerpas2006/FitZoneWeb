import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-menu-admin',
  styleUrl: './menu-admin.css',
  templateUrl: './menu-admin.html',
  imports: [RouterLink, RouterLinkActive],
})
export class MenuAdmin {
  isCollapsed = false;

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }
}
