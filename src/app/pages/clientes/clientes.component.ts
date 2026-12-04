import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon, LucidePencil, LucideTrash2 } from '@lucide/angular';
import { Cliente, ClientePayload } from '../../core/models/cliente.model';
import { ClientesService } from '../../core/services/clientes.service';
import { ToastService } from '../../core/services/toast.service';
import { CrudToolbarComponent } from '../../shared/components/crud-toolbar.component';
import { LoaderComponent } from '../../shared/components/loader.component';
import { ModalComponent } from '../../shared/components/modal.component';

@Component({
  selector: 'app-clientes',
  imports: [ReactiveFormsModule, LucideDynamicIcon, CrudToolbarComponent, LoaderComponent, ModalComponent],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.css'
})
export class ClientesComponent {
  private readonly service = inject(ClientesService);
  private readonly toast = inject(ToastService);

  readonly items = signal<Cliente[]>([]);
  readonly search = signal('');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editing = signal<Cliente | null>(null);
  readonly confirmTarget = signal<Cliente | null>(null);

  readonly form = new FormGroup({
    nombres: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    documento: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    telefono: new FormControl('', { nonNullable: true }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.email] }),
    fechaNacimiento: new FormControl('', { nonNullable: true }),
    alergiasNotas: new FormControl('', { nonNullable: true }),
    preferencias: new FormControl('', { nonNullable: true })
  });

  readonly EditIcon = LucidePencil;
  readonly DeleteIcon = LucideTrash2;

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) return this.items();

    return this.items().filter((item) =>
      `${item.nombres} ${item.documento ?? ''} ${item.email ?? ''} ${item.telefono ?? ''}`.toLowerCase().includes(term)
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
        this.toast.error('No se pudieron cargar los clientes.');
      }
    });
  }

  openNew(): void {
    this.form.reset({
      nombres: '',
      documento: '',
      telefono: '',
      email: '',
      fechaNacimiento: '',
      alergiasNotas: '',
      preferencias: ''
    });
    this.editing.set(null);
    this.modalOpen.set(true);
  }

  openEdit(item: Cliente): void {
    this.form.setValue({
      nombres: item.nombres,
      documento: item.documento ?? '',
      telefono: item.telefono ?? '',
      email: item.email ?? '',
      fechaNacimiento: item.fechaNacimiento ?? '',
      alergiasNotas: item.alergiasNotas ?? '',
      preferencias: item.preferencias ?? ''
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
    const payload: ClientePayload = {
      nombres: raw.nombres.trim(),
      documento: raw.documento.trim(),
      telefono: raw.telefono.trim() || null,
      email: raw.email.trim() || null,
      fechaNacimiento: raw.fechaNacimiento || null,
      alergiasNotas: raw.alergiasNotas.trim() || null,
      preferencias: raw.preferencias.trim() || null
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
        this.toast.success(current ? 'Cliente actualizado.' : 'Cliente registrado.');
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('No se pudo guardar el cliente.');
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
        this.toast.success('Cliente eliminado.');
      },
      error: () => this.toast.error('No se pudo eliminar el cliente.')
    });
  }
}
