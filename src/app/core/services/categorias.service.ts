import { Injectable } from '@angular/core';
import { Categoria, CategoriaPayload } from '../models/categoria.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CategoriasService extends ApiService<Categoria, CategoriaPayload> {
  constructor() {
    super('categorias');
  }
}
