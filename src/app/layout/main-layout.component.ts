import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  LucideAngularModule,
  LucideIconData,
  Menu,
  Scissors,
  Sparkles,
  Tags,
  UserRound,
  Users,
  X
} from '@lucide/angular';
import { AuthService } from '../core/services/auth.service';

interface NavItem {
  label: string;
  path: string;
  icon: LucideIconData;
  exact: boolean;
}

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly session = this.auth.session;
  readonly mobileOpen = signal(false);

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, exact: true },
    { label: 'Citas', path: '/citas', icon: CalendarDays, exact: false },
    { label: 'Servicios', path: '/servicios', icon: Scissors, exact: false },
    { label: 'Categorías', path: '/categorias', icon: Tags, exact: false },
    { label: 'Clientes', path: '/clientes', icon: Users, exact: false },
    { label: 'Especialistas', path: '/especialistas', icon: UserRound, exact: false }
  ];

  readonly LogoIcon = Sparkles;
  readonly LogoutIcon = LogOut;
  readonly MenuIcon = Menu;
  readonly CloseIcon = X;

  readonly initials = computed(() => {
    const name = this.session()?.nombreCompleto ?? 'Aura';
    return name
      .split(' ')
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase();
  });

  logout(): void {
    this.auth.logout();
    this.mobileOpen.set(false);
    this.router.navigate(['/login']);
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
  }
}
