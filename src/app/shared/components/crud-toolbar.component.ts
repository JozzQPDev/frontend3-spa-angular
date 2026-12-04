import { Component, input, output } from '@angular/core';
import { LucideAngularModule, Plus, Search } from '@lucide/angular';

@Component({
  selector: 'app-crud-toolbar',
  imports: [LucideAngularModule],
  template: `
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold sm:text-3xl">{{ title() }}</h1>
        <p class="mt-1 text-sm text-muted">{{ subtitle() }}</p>
      </div>
      <button type="button" class="btn-primary" (click)="create.emit()">
        <lucide-icon [img]="PlusIcon" [size]="17"></lucide-icon>
        {{ newLabel() }}
      </button>
    </div>

    <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
      <div class="relative w-full max-w-md">
        <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
          <lucide-icon [img]="SearchIcon" [size]="18"></lucide-icon>
        </span>
        <input
          type="search"
          class="input-field pl-11"
          [placeholder]="searchPlaceholder()"
          [value]="searchValue()"
          (input)="onSearch($event)"
        />
      </div>
      <span class="status-badge">{{ resultCount() }} registros</span>
    </div>
  `
})
export class CrudToolbarComponent {
  readonly title = input('');
  readonly subtitle = input('');
  readonly newLabel = input('Nuevo registro');
  readonly searchPlaceholder = input('Buscar...');
  readonly searchValue = input('');
  readonly resultCount = input(0);

  readonly searchChange = output<string>();
  readonly create = output<void>();

  readonly PlusIcon = Plus;
  readonly SearchIcon = Search;

  onSearch(event: Event): void {
    this.searchChange.emit((event.target as HTMLInputElement).value);
  }
}
