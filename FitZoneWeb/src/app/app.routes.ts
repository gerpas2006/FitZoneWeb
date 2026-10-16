import { Routes } from '@angular/router';
import { SocioAdminPage } from './pages/socio-admin-page/socio-admin-page';
import { PlanesAdminPage } from './pages/planes-admin-page/planes-admin-page';


export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'sociosAdmin',
    },
    {
        path: 'sociosAdmin',
        component: SocioAdminPage,
    },
    {
        path: 'planesAdmin',
        component: PlanesAdminPage,
    },
];
