import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideCalendarDays,
  LucideLayoutDashboard,
  LucideLogOut,
  LucideDynamicIcon,
  LucideIconInput,
  LucideMenu,
  LucideScissors,
  LucideSparkles,
  LucideTags,
  LucideUserRound,
  LucideUsers,
  LucideX
} from '@lucide/angular';
import { AuthService } from '../core/services/auth.service';

interface NavItem {
  label: string;
  path: string;
  icon: LucideIconInput;
  exact: boolean;
}

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideDynamicIcon],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly session = this.auth.session;
  readonly mobileOpen = signal(false);

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: LucideLayoutDashboard, exact: true },
    { label: 'Citas', path: '/citas', icon: LucideCalendarDays, exact: false },
    { label: 'Servicios', path: '/servicios', icon: LucideScissors, exact: false },
    { label: 'Categorías', path: '/categorias', icon: LucideTags, exact: false },
    { label: 'Clientes', path: '/clientes', icon: LucideUsers, exact: false },
    { label: 'Especialistas', path: '/especialistas', icon: LucideUserRound, exact: false }
  ];

  readonly LogoIcon = LucideSparkles;
  readonly LogoutIcon = LucideLogOut;
  readonly MenuIcon = LucideMenu;
  readonly CloseIcon = LucideX;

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
