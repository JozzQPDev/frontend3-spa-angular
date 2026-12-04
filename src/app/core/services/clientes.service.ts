import { Injectable } from '@angular/core';
import { Cliente, ClientePayload } from '../models/cliente.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ClientesService extends ApiService<Cliente, ClientePayload> {
  constructor() {
    super('clientes');
  }
}
