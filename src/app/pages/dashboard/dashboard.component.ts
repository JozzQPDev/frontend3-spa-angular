import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import {
  LucideArrowRight,
  LucideCalendarCheck,
  LucideCalendarDays,
  LucideChartNoAxesCombined,
  LucideClock,
  LucideDynamicIcon,
  LucideIconInput,
  LucideScissors,
  LucideSparkles,
  LucideTags,
  LucideTrendingUp,
  LucideUserRound,
  LucideUsers,
  LucideWallet
} from '@lucide/angular';
import { AuthService } from '../../core/services/auth.service';
import { CategoriasService } from '../../core/services/categorias.service';
import { CitasService } from '../../core/services/citas.service';
import { ResumenService } from '../../core/services/resumen.service';
import { ServiciosService } from '../../core/services/servicios.service';
import { ToastService } from '../../core/services/toast.service';
import { Cita } from '../../core/models/cita.model';
import { Resumen } from '../../core/models/resumen.model';
import { LoaderComponent } from '../../shared/components/loader.component';

interface Kpi {
  label: string;
  value: string;
  tag: string;
  hint: string;
  icon: LucideIconInput;
}

interface QuickLink {
  label: string;
  description: string;
  path: string;
  icon: LucideIconInput;
}

interface MetricBar {
  label: string;
  count: number;
  percent: number;
}

interface StatusSlice {
  label: string;
  count: number;
  percent: number;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, LucideDynamicIcon, LoaderComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  private readonly resumenService = inject(ResumenService);
  private readonly citasService = inject(CitasService);
  private readonly serviciosService = inject(ServiciosService);
  private readonly categoriasService = inject(CategoriasService);
  private readonly toast = inject(ToastService);

  readonly session = inject(AuthService).session;

  private readonly currency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });

  private readonly statusColors: Record<string, string> = {
    Completada: '#233D3B',
    Confirmada: '#B08D57',
    Pendiente: '#8FA9A1',
    Cancelada: '#D98E86',
    Otros: '#636E6C'
  };

  readonly loading = signal(true);
  readonly resumen = signal<Resumen | null>(null);
  readonly citas = signal<Cita[]>([]);
  readonly serviciosCount = signal(0);
  readonly categoriasCount = signal(0);

  readonly firstName = computed(() => this.session()?.nombreCompleto.split(' ')[0] ?? 'equipo');

  readonly todayLabel = new Intl.DateTimeFormat('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  readonly todayCitas = computed(() =>
    this.citas()
      .filter((cita) => cita.fecha === this.todayKey())
      .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
  );

  readonly upcomingCitas = computed(() =>
    this.citas()
      .filter((cita) => cita.fecha >= this.todayKey() && cita.estado !== 'Completada' && cita.estado !== 'Cancelada')
      .sort((a, b) => `${a.fecha}T${a.horaInicio}`.localeCompare(`${b.fecha}T${b.horaInicio}`))
      .slice(0, 5)
  );

  readonly nextCita = computed(() => this.upcomingCitas()[0] ?? null);

  readonly ingresosHoy = computed(() =>
    this.todayCitas()
      .filter((cita) => cita.estado === 'Completada')
      .reduce((total, cita) => total + (cita.total ?? 0), 0)
  );

  readonly kpis = computed<Kpi[]>(() => {
    const data = this.resumen();
    return [
      {
        label: 'Clientes registrados',
        value: String(data?.totalClientes ?? 0),
        tag: 'Clientes',
        hint: 'Fichas activas en el sistema',
        icon: LucideUsers
      },
      {
        label: 'Servicios activos',
        value: String(data?.serviciosActivos ?? 0),
        tag: 'Catálogo',
        hint: `${this.categoriasCount()} categorías disponibles`,
        icon: LucideScissors
      },
      {
        label: 'Citas pendientes',
        value: String(data?.citasPendientes ?? 0),
        tag: 'Agenda',
        hint: `${this.todayCitas().length} citas programadas hoy`,
        icon: LucideCalendarDays
      },
      {
        label: 'Ingresos completados',
        value: this.formatCurrency(data?.ingresosCompletados ?? 0),
        tag: 'Ingresos',
        hint: `${this.formatCurrency(this.ingresosHoy())} registrados hoy`,
        icon: LucideWallet
      }
    ];
  });

  readonly statusSlices = computed<StatusSlice[]>(() => {
    const counts = new Map<string, number>([
      ['Completada', 0],
      ['Confirmada', 0],
      ['Pendiente', 0],
      ['Cancelada', 0]
    ]);

    for (const cita of this.citas()) {
      const key = counts.has(cita.estado) ? cita.estado : 'Otros';
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    const total = this.citas().length || 1;
    return [...counts.entries()]
      .map(([label, count]) => ({
        label,
        count,
        color: this.statusColor(label),
        percent: (count / total) * 100
      }))
      .filter((slice) => slice.count > 0);
  });

  readonly statusGradient = computed(() => {
    const slices = this.statusSlices();
    if (!slices.length) return 'conic-gradient(#EBF1EF 0% 100%)';

    let cursor = 0;
    const parts = slices.map((slice) => {
      const start = cursor;
      cursor += slice.percent;
      return `${slice.color} ${start.toFixed(2)}% ${cursor.toFixed(2)}%`;
    });

    return `conic-gradient(${parts.join(', ')})`;
  });

  readonly workload = computed<MetricBar[]>(() => this.groupBy(this.activeCitas(), (cita) => cita.especialistaNombre ?? 'Sin asignar'));

  readonly topServices = computed<MetricBar[]>(() => this.groupBy(this.activeCitas(), (cita) => cita.servicioNombre ?? 'Servicio'));

  readonly quickLinks: QuickLink[] = [
    { label: 'Citas', description: 'Organiza la agenda', path: '/citas', icon: LucideCalendarDays },
    { label: 'Servicios', description: 'Administra el catálogo', path: '/servicios', icon: LucideScissors },
    { label: 'Categorías', description: 'Clasifica los servicios', path: '/categorias', icon: LucideTags },
    { label: 'Clientes', description: 'Gestiona fichas', path: '/clientes', icon: LucideUsers },
    { label: 'Especialistas', description: 'Administra el equipo', path: '/especialistas', icon: LucideUserRound }
  ];

  readonly ClockIcon = LucideClock;
  readonly CalendarIcon = LucideCalendarDays;
  readonly CalendarCheckIcon = LucideCalendarCheck;
  readonly SparkleIcon = LucideSparkles;
  readonly ArrowIcon = LucideArrowRight;
  readonly TrendIcon = LucideTrendingUp;
  readonly ChartIcon = LucideChartNoAxesCombined;
  readonly ScissorsIcon = LucideScissors;

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);

    forkJoin({
      resumen: this.resumenService.get(),
      citas: this.citasService.list(),
      servicios: this.serviciosService.list(),
      categorias: this.categoriasService.list()
    }).subscribe({
      next: ({ resumen, citas, servicios, categorias }) => {
        this.resumen.set(resumen);
        this.citas.set(citas);
        this.serviciosCount.set(servicios.length);
        this.categoriasCount.set(categorias.length);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('No se pudo cargar el panel. Verifica la conexión.');
      }
    });
  }

  statusColor(status: string): string {
    return this.statusColors[status] ?? this.statusColors['Otros'];
  }

  formatCurrency(value: number): string {
    return this.currency.format(value);
  }

  private activeCitas(): Cita[] {
    return this.citas().filter((cita) => cita.estado !== 'Cancelada');
  }

  private groupBy(items: Cita[], keyOf: (item: Cita) => string): MetricBar[] {
    const counts = new Map<string, number>();

    for (const item of items) {
      const key = keyOf(item);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    const max = Math.max(1, ...counts.values());
    return [...counts.entries()]
      .map(([label, count]) => ({ label, count, percent: Math.round((count / max) * 100) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }

  private todayKey(): string {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  }
}
