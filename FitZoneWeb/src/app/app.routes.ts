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
import { SociosRecepcionPage } from './pages/socios-recepcion-page/socios-recepcion-page';
import { FichaSocioPage } from './pages/ficha-socio-page/ficha-socio-page';
import { CuotasSocioPage } from './pages/cuotas-socio-page/cuotas-socio-page';
import { ActividadesSocioPage } from './pages/actividades-socio-page/actividades-socio-page';
import { ReservasSocioPage } from './pages/reservas-socio-page/reservas-socio-page';
import { PaginaPublicaPage } from './pages/pagina-publica-page/pagina-publica-page';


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
    },
    {
        path: 'planesAdmin',
        component: PlanesAdminPage,
    },
    {
        path: 'cuotasAdmin',
        component: CuotasAdminPage,
    },
    {
        path: 'accesosAdmin',
        component: AccesosAdminPage,
    },
    {
        path: 'informesAdmin',
        component: InformesAdminPage,
    },
    {
        path: 'tornoRecepcion',
        component: TornoRecepcionPage,
    },    
    {
        path: 'aforoRecepcion',
        component: AforoRecepcionPage,
    },    
    {
        path: 'cuotasRecepcion',
        component: CuotasRecepcionPage,
    },    
    {
        path: 'sociosRecepcion',
        component: SociosRecepcionPage,
    },  
    {
        path: 'fichaSocio',
        component: FichaSocioPage,
    },  
    {
        path: 'cuotasSocio',
        component: CuotasSocioPage,
    },  
    {
        path: 'actividadesSocio',
        component: ActividadesSocioPage,
    },    
    {
        path: 'reservasSocio',
        component: ReservasSocioPage,
    },
];
