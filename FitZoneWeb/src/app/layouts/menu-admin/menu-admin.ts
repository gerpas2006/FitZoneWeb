import { AfterViewInit, Component, ElementRef, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-menu-admin',
  styleUrl: './menu-admin.css',
  templateUrl: './menu-admin.html',
  imports: [RouterLink, RouterLinkActive],
})
export class MenuAdmin implements AfterViewInit {
  private readonly esNavegador = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  // En pantallas pequeñas el menú empieza cerrado para no tapar el contenido
  isCollapsed = this.esNavegador && window.innerWidth <= 768;

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  /**
   * En móvil el menú es una barra inferior que se desliza en horizontal (hay más
   * secciones de las que caben). Al entrar en una página se desplaza la barra
   * para que la sección activa quede a la vista.
   */
  ngAfterViewInit(): void {
    if (!this.esNavegador || window.innerWidth > 768) return;
    // setTimeout: routerLinkActive pone la clase "active" justo después de pintar la vista
    setTimeout(() => {
      const activo = this.host.nativeElement.querySelector<HTMLElement>('.nav-item.active');
      activo?.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
  }
}
