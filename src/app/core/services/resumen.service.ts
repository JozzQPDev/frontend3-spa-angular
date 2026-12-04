import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Resumen } from '../models/resumen.model';
import { apiUrl } from './api-url';

@Injectable({ providedIn: 'root' })
export class ResumenService {
  private readonly http = inject(HttpClient);

  get(): Observable<Resumen> {
    return this.http.get<Resumen>(apiUrl('resumen'));
  }
}
