import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon, LucidePencil, LucideTrash2 } from '@lucide/angular';
import { Categoria } from '../../core/models/categoria.model';
import { CategoriasService } from '../../core/services/categorias.service';
import { ToastService } from '../../core/services/toast.service';
import { CrudToolbarComponent } from '../../shared/components/crud-toolbar.component';
import { LoaderComponent } from '../../shared/components/loader.component';
import { ModalComponent } from '../../shared/components/modal.component';

@Component({
  selector: 'app-categorias',
  imports: [ReactiveFormsModule, LucideDynamicIcon, CrudToolbarComponent, LoaderComponent, ModalComponent],
  templateUrl: './categorias.component.html',
  styleUrl: './categorias.component.css'
})
export class CategoriasComponent {
  private readonly service = inject(CategoriasService);
  private readonly toast = inject(ToastService);

  readonly items = signal<Categoria[]>([]);
  readonly search = signal('');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editing = signal<Categoria | null>(null);
  readonly confirmTarget = signal<Categoria | null>(null);

  readonly form = new FormGroup({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    descripcion: new FormControl('', { nonNullable: true })
  });

  readonly EditIcon = LucidePencil;
  readonly DeleteIcon = LucideTrash2;

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) return this.items();

    return this.items().filter((item) =>
      `${item.nombre} ${item.descripcion ?? ''}`.toLowerCase().includes(term)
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
        this.toast.error('No se pudieron cargar las categorías.');
      }
    });
  }

  openNew(): void {
    this.form.reset({ nombre: '', descripcion: '' });
    this.editing.set(null);
    this.modalOpen.set(true);
  }

  openEdit(item: Categoria): void {
    this.form.setValue({ nombre: item.nombre, descripcion: item.descripcion ?? '' });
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
    const payload = {
      nombre: raw.nombre.trim(),
      descripcion: raw.descripcion.trim() || null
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
        this.toast.success(current ? 'Categoría actualizada.' : 'Categoría creada.');
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('No se pudo guardar la categoría.');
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
        this.toast.success('Categoría eliminada.');
      },
      error: () => this.toast.error('No se pudo eliminar la categoría.')
    });
  }
}
