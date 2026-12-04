import { Injectable } from '@angular/core';
import { Servicio, ServicioPayload } from '../models/servicio.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ServiciosService extends ApiService<Servicio, ServicioPayload> {
  constructor() {
    super('servicios');
  }
}
