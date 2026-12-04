import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { map, Observable } from 'rxjs';
import { LoginRequest, LoginResponse, Session } from '../models/auth.model';
import { apiUrl } from './api-url';

const SESSION_KEY = 'aura_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  readonly session = signal<Session | null>(this.readSession());

  login(credentials: LoginRequest): Observable<Session> {
    return this.http.post<LoginResponse>(apiUrl('auth/login'), credentials).pipe(
      map((response) => {
        const session: Session = {
          id: response.id,
          nombreCompleto: response.nombreCompleto,
          email: response.email,
          rol: response.rol,
          especialistaId: response.especialistaId ?? null
        };

        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        this.session.set(session);
        return session;
      })
    );
  }

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    this.session.set(null);
  }

  isAuthenticated(): boolean {
    return this.session() !== null;
  }

  private readSession(): Session | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      return null;
    }
  }
}
