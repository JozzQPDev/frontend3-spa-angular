import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { LucideDynamicIcon, LucidePencil, LucideTrash2 } from '@lucide/angular';
import { Cliente } from '../../core/models/cliente.model';
import { Cita, CitaPayload } from '../../core/models/cita.model';
import { Especialista } from '../../core/models/especialista.model';
import { Servicio } from '../../core/models/servicio.model';
import { ClientesService } from '../../core/services/clientes.service';
import { CitasService } from '../../core/services/citas.service';
import { EspecialistasService } from '../../core/services/especialistas.service';
import { ServiciosService } from '../../core/services/servicios.service';
import { ToastService } from '../../core/services/toast.service';
import { CrudToolbarComponent } from '../../shared/components/crud-toolbar.component';
import { LoaderComponent } from '../../shared/components/loader.component';
import { ModalComponent } from '../../shared/components/modal.component';

@Component({
  selector: 'app-citas',
  imports: [ReactiveFormsModule, LucideDynamicIcon, CrudToolbarComponent, LoaderComponent, ModalComponent],
  templateUrl: './citas.component.html',
  styleUrl: './citas.component.css'
})
export class CitasComponent {
  private readonly service = inject(CitasService);
  private readonly clientesService = inject(ClientesService);
  private readonly serviciosService = inject(ServiciosService);
  private readonly especialistasService = inject(EspecialistasService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly items = signal<Cita[]>([]);
  readonly clientes = signal<Cliente[]>([]);
  readonly servicios = signal<Servicio[]>([]);
  readonly especialistas = signal<Especialista[]>([]);

  readonly search = signal('');
  readonly especialistaFiltro = signal<number | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editing = signal<Cita | null>(null);
  readonly confirmTarget = signal<Cita | null>(null);

  readonly estados = ['Pendiente', 'Confirmada', 'Completada', 'Cancelada'];
  readonly metodosPago = ['Efectivo', 'Yape', 'Plin', 'Tarjeta', 'Transferencia'];

  readonly form = new FormGroup({
    clienteId: new FormControl<number | null>(null, Validators.required),
    servicioId: new FormControl<number | null>(null, Validators.required),
    especialistaId: new FormControl<number | null>(null, Validators.required),
    fecha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    horaInicio: new FormControl('09:00', { nonNullable: true, validators: [Validators.required] }),
    estado: new FormControl('Pendiente', { nonNullable: true, validators: [Validators.required] }),
    metodoPago: new FormControl('Efectivo', { nonNullable: true }),
    observaciones: new FormControl('', { nonNullable: true })
  });

  readonly EditIcon = LucidePencil;
  readonly DeleteIcon = LucideTrash2;

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) return this.items();

    return this.items().filter((item) =>
      `${item.clienteNombre ?? ''} ${item.servicioNombre ?? ''} ${item.especialistaNombre ?? ''} ${item.estado}`
        .toLowerCase()
        .includes(term)
    );
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);

    forkJoin({
      citas: this.service.list(this.especialistaFiltro()),
      clientes: this.clientesService.list(),
      servicios: this.serviciosService.list(),
      especialistas: this.especialistasService.list()
    }).subscribe({
      next: ({ citas, clientes, servicios, especialistas }) => {
        this.items.set(citas);
        this.clientes.set(clientes);
        this.servicios.set(servicios);
        this.especialistas.set(especialistas);
        this.loading.set(false);

        if (this.route.snapshot.queryParamMap.get('nuevo') === '1') {
          this.openNew();
          this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
        }
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('No se pudieron cargar las citas.');
      }
    });
  }

  onFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.especialistaFiltro.set(value ? Number(value) : null);
    this.load();
  }

  openNew(): void {
    this.form.reset({
      clienteId: this.clientes()[0]?.id ?? null,
      servicioId: this.servicios()[0]?.id ?? null,
      especialistaId: this.especialistas()[0]?.id ?? null,
      fecha: this.todayKey(),
      horaInicio: '09:00',
      estado: 'Pendiente',
      metodoPago: 'Efectivo',
      observaciones: ''
    });
    this.editing.set(null);
    this.modalOpen.set(true);
  }

  openEdit(item: Cita): void {
    this.form.setValue({
      clienteId: item.clienteId,
      servicioId: item.servicioId,
      especialistaId: item.especialistaId,
      fecha: item.fecha,
      horaInicio: item.horaInicio,
      estado: item.estado,
      metodoPago: item.metodoPago ?? '',
      observaciones: item.observaciones ?? ''
    });
    this.editing.set(item);
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload: CitaPayload = {
      clienteId: Number(raw.clienteId),
      servicioId: Number(raw.servicioId),
      especialistaId: Number(raw.especialistaId),
      fecha: raw.fecha,
      horaInicio: raw.horaInicio,
      estado: raw.estado,
      metodoPago: raw.metodoPago || null,
      observaciones: raw.observaciones.trim() || null
    };
    const current = this.editing();
    const request = current ? this.service.update(current.id, payload) : this.service.create(payload);

    request.subscribe({
      next: (saved) => {
        this.items.update((list) =>
          current ? list.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...list]
        );
        this.saving.set(false);
        this.modalOpen.set(false);
        this.toast.success(current ? 'Cita actualizada.' : 'Cita registrada.');
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('No se pudo guardar la cita. Revisa los datos e intenta de nuevo.');
      }
    });
  }

  confirmDelete(): void {
    const target = this.confirmTarget();
    if (!target) return;

    this.service.remove(target.id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((item) => item.id !== target.id));
        this.confirmTarget.set(null);
        this.toast.success('Cita eliminada.');
      },
      error: () => this.toast.error('No se pudo eliminar la cita.')
    });
  }

  clienteNombre(id: number): string {
    return this.clientes().find((item) => item.id === id)?.nombres ?? '—';
  }

  servicioNombre(id: number): string {
    return this.servicios().find((item) => item.id === id)?.nombre ?? '—';
  }

  especialistaNombre(id: number): string {
    return this.especialistas().find((item) => item.id === id)?.nombres ?? '—';
  }

  private todayKey(): string {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  }
}
