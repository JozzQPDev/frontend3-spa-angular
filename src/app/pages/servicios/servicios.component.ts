import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { LucideDynamicIcon, LucidePencil, LucideTrash2 } from '@lucide/angular';
import { Categoria } from '../../core/models/categoria.model';
import { Servicio, ServicioPayload } from '../../core/models/servicio.model';
import { CategoriasService } from '../../core/services/categorias.service';
import { ServiciosService } from '../../core/services/servicios.service';
import { ToastService } from '../../core/services/toast.service';
import { CrudToolbarComponent } from '../../shared/components/crud-toolbar.component';
import { LoaderComponent } from '../../shared/components/loader.component';
import { ModalComponent } from '../../shared/components/modal.component';

@Component({
  selector: 'app-servicios',
  imports: [ReactiveFormsModule, LucideDynamicIcon, CrudToolbarComponent, LoaderComponent, ModalComponent],
  templateUrl: './servicios.component.html',
  styleUrl: './servicios.component.css'
})
export class ServiciosComponent {
  private readonly service = inject(ServiciosService);
  private readonly categoriasService = inject(CategoriasService);
  private readonly toast = inject(ToastService);

  readonly items = signal<Servicio[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly search = signal('');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editing = signal<Servicio | null>(null);
  readonly confirmTarget = signal<Servicio | null>(null);

  readonly form = new FormGroup({
    categoriaId: new FormControl<number | null>(null, Validators.required),
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    descripcion: new FormControl('', { nonNullable: true }),
    duracionMin: new FormControl(30, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    precioBase: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0)] }),
    comisionPct: new FormControl<number | null>(null, [Validators.min(0), Validators.max(100)])
  });

  readonly EditIcon = LucidePencil;
  readonly DeleteIcon = LucideTrash2;

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) return this.items();

    return this.items().filter((item) =>
      `${item.nombre} ${item.descripcion ?? ''} ${item.categoriaNombre ?? ''}`.toLowerCase().includes(term)
    );
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);

    forkJoin({
      servicios: this.service.list(),
      categorias: this.categoriasService.list()
    }).subscribe({
      next: ({ servicios, categorias }) => {
        this.items.set(servicios);
        this.categorias.set(categorias);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('No se pudieron cargar los servicios.');
      }
    });
  }

  openNew(): void {
    this.form.reset({
      categoriaId: this.categorias()[0]?.id ?? null,
      nombre: '',
      descripcion: '',
      duracionMin: 30,
      precioBase: 0,
      comisionPct: null
    });
    this.editing.set(null);
    this.modalOpen.set(true);
  }

  openEdit(item: Servicio): void {
    this.form.setValue({
      categoriaId: item.categoriaId,
      nombre: item.nombre,
      descripcion: item.descripcion ?? '',
      duracionMin: item.duracionMin,
      precioBase: item.precioBase,
      comisionPct: item.comisionPct ?? null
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
    const payload: ServicioPayload = {
      categoriaId: Number(raw.categoriaId),
      nombre: raw.nombre.trim(),
      descripcion: raw.descripcion.trim() || null,
      duracionMin: Number(raw.duracionMin),
      precioBase: Number(raw.precioBase),
      comisionPct: raw.comisionPct === null ? null : Number(raw.comisionPct)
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
        this.toast.success(current ? 'Servicio actualizado.' : 'Servicio creado.');
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('No se pudo guardar el servicio.');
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
        this.toast.success('Servicio eliminado.');
      },
      error: () => this.toast.error('No se pudo eliminar el servicio.')
    });
  }
}
