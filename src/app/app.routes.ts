import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Iniciar sesión | Aura',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        title: 'Panel | Aura',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent)
      },
      {
        path: 'citas',
        title: 'Citas | Aura',
        loadComponent: () => import('./pages/citas/citas.component').then((m) => m.CitasComponent)
      },
      {
        path: 'servicios',
        title: 'Servicios | Aura',
        loadComponent: () => import('./pages/servicios/servicios.component').then((m) => m.ServiciosComponent)
      },
      {
        path: 'categorias',
        title: 'Categorías | Aura',
        loadComponent: () => import('./pages/categorias/categorias.component').then((m) => m.CategoriasComponent)
      },
      {
        path: 'clientes',
        title: 'Clientes | Aura',
        loadComponent: () => import('./pages/clientes/clientes.component').then((m) => m.ClientesComponent)
      },
      {
        path: 'especialistas',
        title: 'Especialistas | Aura',
        loadComponent: () => import('./pages/especialistas/especialistas.component').then((m) => m.EspecialistasComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
