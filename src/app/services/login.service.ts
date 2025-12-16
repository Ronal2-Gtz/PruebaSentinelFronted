
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface LoginAttempt {
  user: string;
  ip: string;
  result: 'exitoso' | 'fallido';
  timestamp?: string;
  suspicious?: boolean;
}

@Injectable({ providedIn: 'root' })
export class LoginService {
  readonly apiUrl = 'http://localhost:4001/api/logins';

  constructor(readonly http: HttpClient) {}

  registerAttempt(attempt: LoginAttempt): Observable<LoginAttempt> {
    return this.http.post<LoginAttempt>(this.apiUrl, attempt);
  }

  getAttempts(): Observable<LoginAttempt[]> {
    return this.http.get<LoginAttempt[]>(this.apiUrl);
  }
}
