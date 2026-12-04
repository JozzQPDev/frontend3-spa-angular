import { Injectable } from '@angular/core';
import { Especialista, EspecialistaPayload } from '../models/especialista.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class EspecialistasService extends ApiService<Especialista, EspecialistaPayload> {
  constructor() {
    super('especialistas');
  }
}
