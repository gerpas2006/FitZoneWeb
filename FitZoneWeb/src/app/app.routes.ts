import { Routes } from '@angular/router';
import { SocioAdminPage } from './pages/socio-admin-page/socio-admin-page';
import { PlanesAdminPage } from './pages/planes-admin-page/planes-admin-page';
import { CuotasAdminPage } from './pages/cuotas-admin-page/cuotas-admin-page';
import { AccesosAdminPage } from './pages/accesos-admin-page/accesos-admin-page';
import { InformesAdminPage } from './pages/informes-admin-page/informes-admin-page';
import { LoginPages } from './pages/login-pages/login-pages';
import { TornoRecepcionPage } from './pages/torno-recepcion-page/torno-recepcion-page';
import { AforoRecepcionPage } from './pages/aforo-recepcion-page/aforo-recepcion-page';
import { CuotasRecepcionPage } from './pages/cuotas-recepcion-page/cuotas-recepcion-page';
import { FichaSocioPage } from './pages/ficha-socio-page/ficha-socio-page';
import { CuotasSocioPage } from './pages/cuotas-socio-page/cuotas-socio-page';
import { ActividadesSocioPage } from './pages/actividades-socio-page/actividades-socio-page';
import { ReservasSocioPage } from './pages/reservas-socio-page/reservas-socio-page';
import { PaginaPublicaPage } from './pages/pagina-publica-page/pagina-publica-page';
import { roleGuard } from './guards/role.guard';
import { UsuariosAdminPage } from './pages/usuarios-admin-page/usuarios-admin-page';
import { MorososAdminPage } from './pages/morosos-admin-page/morosos-admin-page';
import { ActividadesAdminPage } from './pages/actividades-admin-page/actividades-admin-page';


export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        redirectTo: '/inicio',
    },
    {
        path: 'inicio',
        component: PaginaPublicaPage,
    },
    {
        path: 'login',
        component: LoginPages,
    },
    {
        path: 'sociosAdmin',
        component: SocioAdminPage,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
    },
    {
        path: 'usuariosAdmin',
        component: UsuariosAdminPage,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
    },
    {
        path: 'planesAdmin',
        component: PlanesAdminPage,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
    },
    {
        path: 'actividadesAdmin',
        component: ActividadesAdminPage,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
    },
    {
        path: 'cuotasAdmin',
        component: CuotasAdminPage,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
    },
    {
        path: 'morososAdmin',
        component: MorososAdminPage,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
    },
    {
        path: 'accesosAdmin',
        component: AccesosAdminPage,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
    },
    {
        path: 'informesAdmin',
        component: InformesAdminPage,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
    },
    {
        path: 'tornoRecepcion',
        component: TornoRecepcionPage,
        canActivate: [roleGuard],
        data: { roles: ['RECEPCION', 'ADMIN'] },
    },    
    {
        path: 'aforoRecepcion',
        component: AforoRecepcionPage,
        canActivate: [roleGuard],
        data: { roles: ['RECEPCION', 'ADMIN'] },
    },    
    {
        path: 'cuotasRecepcion',
        component: CuotasRecepcionPage,
        canActivate: [roleGuard],
        data: { roles: ['RECEPCION', 'ADMIN'] },
    },    
    {
        path: 'sociosRecepcion',
        // Misma página que el administrador: oculta lo que recepción no puede hacer
        component: SocioAdminPage,
        canActivate: [roleGuard],
        data: { roles: ['RECEPCION', 'ADMIN'] },
    },  
    {
        path: 'morososRecepcion',
        component: MorososAdminPage,
        canActivate: [roleGuard],
        data: { roles: ['RECEPCION', 'ADMIN'] },
    },
    {
        path: 'fichaSocio',
        component: FichaSocioPage,
        canActivate: [roleGuard],
        data: { roles: ['SOCIO'] },
    },  
    {
        path: 'cuotasSocio',
        component: CuotasSocioPage,
        canActivate: [roleGuard],
        data: { roles: ['SOCIO'] },
    },  
    {
        path: 'actividadesSocio',
        component: ActividadesSocioPage,
        canActivate: [roleGuard],
        data: { roles: ['SOCIO'] },
    },    
    {
        path: 'reservasSocio',
        component: ReservasSocioPage,
        canActivate: [roleGuard],
        data: { roles: ['SOCIO'] },
    },
    {
        path: '**',
        redirectTo: '/inicio',
    },
];
