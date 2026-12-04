import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Cita, CitaPayload } from '../models/cita.model';
import { apiUrl } from './api-url';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CitasService extends ApiService<Cita, CitaPayload> {
  constructor() {
    super('citas');
  }

  override list(especialistaId?: number | null): Observable<Cita[]> {
    let params = new HttpParams();

    if (especialistaId) {
      params = params.set('especialistaId', especialistaId);
    }

    return this.http.get<Cita[]>(apiUrl('citas'), { params });
  }
}
