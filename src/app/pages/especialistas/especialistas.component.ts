import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon, LucidePencil, LucideTrash2 } from '@lucide/angular';
import { Especialista, EspecialistaPayload } from '../../core/models/especialista.model';
import { EspecialistasService } from '../../core/services/especialistas.service';
import { ToastService } from '../../core/services/toast.service';
import { CrudToolbarComponent } from '../../shared/components/crud-toolbar.component';
import { LoaderComponent } from '../../shared/components/loader.component';
import { ModalComponent } from '../../shared/components/modal.component';

@Component({
  selector: 'app-especialistas',
  imports: [ReactiveFormsModule, LucideDynamicIcon, CrudToolbarComponent, LoaderComponent, ModalComponent],
  templateUrl: './especialistas.component.html',
  styleUrl: './especialistas.component.css'
})
export class EspecialistasComponent {
  private readonly service = inject(EspecialistasService);
  private readonly toast = inject(ToastService);

  readonly items = signal<Especialista[]>([]);
  readonly search = signal('');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editing = signal<Especialista | null>(null);
  readonly confirmTarget = signal<Especialista | null>(null);

  readonly turnos = ['Mañana', 'Tarde', 'Noche'];

  readonly form = new FormGroup({
    nombres: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    especialidad: new FormControl('', { nonNullable: true }),
    telefono: new FormControl('', { nonNullable: true }),
    turno: new FormControl('', { nonNullable: true }),
    comisionPct: new FormControl<number | null>(null, [Validators.min(0), Validators.max(100)]),
    profileEmail: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] })
  });

  readonly EditIcon = LucidePencil;
  readonly DeleteIcon = LucideTrash2;

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) return this.items();

    return this.items().filter((item) =>
      `${item.nombres} ${item.especialidad ?? ''} ${item.profileEmail ?? ''} ${item.turno ?? ''}`.toLowerCase().includes(term)
    );
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.service.list().subscribe({
      next: (items) => {
        this.items.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('No se pudieron cargar los especialistas.');
      }
    });
  }

  openNew(): void {
    this.form.reset({
      nombres: '',
      especialidad: '',
      telefono: '',
      turno: '',
      comisionPct: null,
      profileEmail: ''
    });
    this.editing.set(null);
    this.modalOpen.set(true);
  }

  openEdit(item: Especialista): void {
    this.form.setValue({
      nombres: item.nombres,
      especialidad: item.especialidad ?? '',
      telefono: item.telefono ?? '',
      turno: item.turno ?? '',
      comisionPct: item.comisionPct ?? null,
      profileEmail: item.profileEmail ?? ''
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
    const payload: EspecialistaPayload = {
      nombres: raw.nombres.trim(),
      especialidad: raw.especialidad.trim() || null,
      telefono: raw.telefono.trim() || null,
      turno: raw.turno || null,
      comisionPct: raw.comisionPct === null ? null : Number(raw.comisionPct),
      profileEmail: raw.profileEmail.trim()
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
        this.toast.success(current ? 'Especialista actualizado.' : 'Especialista registrado.');
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('No se pudo guardar el especialista.');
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
        this.toast.success('Especialista eliminado.');
      },
      error: () => this.toast.error('No se pudo eliminar el especialista.')
    });
  }
}
