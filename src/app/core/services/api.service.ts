import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiUrl } from './api-url';

@Injectable({ providedIn: 'root' })
export abstract class ApiService<T extends { id: number }, TPayload extends object = Partial<T>> {
  protected readonly http = inject(HttpClient);

  protected constructor(protected readonly resource: string) {}

  protected get url(): string {
    return apiUrl(this.resource);
  }

  list(): Observable<T[]> {
    return this.http.get<T[]>(this.url);
  }

  getById(id: number): Observable<T> {
    return this.http.get<T>(`${this.url}/${id}`);
  }

  create(payload: TPayload): Observable<T> {
    return this.http.post<T>(this.url, payload);
  }

  update(id: number, payload: TPayload): Observable<T> {
    return this.http.put<T>(`${this.url}/${id}`, payload);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
