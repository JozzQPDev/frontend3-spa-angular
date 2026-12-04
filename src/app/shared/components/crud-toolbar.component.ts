import { Component, input, output } from '@angular/core';
import { LucideDynamicIcon, LucidePlus, LucideSearch } from '@lucide/angular';

@Component({
  selector: 'app-crud-toolbar',
  imports: [LucideDynamicIcon],
  template: `
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold sm:text-3xl">{{ title() }}</h1>
        <p class="mt-1 text-sm text-muted">{{ subtitle() }}</p>
      </div>
      <button type="button" class="btn-primary" (click)="create.emit()">
        <svg [lucideIcon]="PlusIcon" [size]="17"></svg>
        {{ newLabel() }}
      </button>
    </div>

    <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
      <div class="relative w-full max-w-md">
        <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
          <svg [lucideIcon]="SearchIcon" [size]="18"></svg>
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

  readonly PlusIcon = LucidePlus;
  readonly SearchIcon = LucideSearch;

  onSearch(event: Event): void {
    this.searchChange.emit((event.target as HTMLInputElement).value);
  }
}
