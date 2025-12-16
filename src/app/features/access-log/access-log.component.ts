
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoginService, LoginAttempt } from '../../services/login.service'
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';

@Component({
  selector: 'app-access-log',
  templateUrl: './access-log.component.html',
  imports: [ReactiveFormsModule, NgIf, NgFor, NgClass, DatePipe],
  styleUrls: ['./access-log.component.scss']
})
export class AccessLogComponent implements OnInit {
  attempts: LoginAttempt[] = [];
  form: FormGroup;
  isLoading = false;
  isSubmitting = false;
  message: { text: string; type: 'success' | 'error' } | null = null;

  constructor(readonly fb: FormBuilder, readonly loginService: LoginService) {
    
    this.form = this.fb.group({
      user: ['', [Validators.required]],
      ip: ['', [Validators.required]],
      result: ['exitoso', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadAttempts();
  }

  submit(): void {
    if (this.form.invalid) return;
    
    this.isSubmitting = true;
    this.message = null;
    const attempt: LoginAttempt = this.form.value;
    this.loginService.registerAttempt(attempt).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.message = { text: 'Intento registrado exitosamente', type: 'success' };
        this.form.reset({ result: 'exitoso' });
        this.loadAttempts();
        setTimeout(() => this.message = null, 3000);
      },
      error: (err) => {
        this.isSubmitting = false;
        
        if (err.error?.blocked) {
          this.message = { text: 'Usuario bloqueado por múltiples intentos fallidos', type: 'error' };
        } else {
          this.message = { text: 'Error al registrar el intento', type: 'error' };
        }
        
        console.error('Error registrando intento:', err);
        setTimeout(() => this.message = null, 3000);
      }
    });
  }

  loadAttempts(): void {
    this.isLoading = true;
    this.loginService.getAttempts().subscribe({
      next: (response: any) => {
        const attemptsData = response.attempts || [];
        this.attempts = attemptsData.map((attempt: any) => ({
          ...attempt,
          suspicious: attempt.suspect
        }));
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error cargando intentos:', err);
        this.isLoading = false;
        this.message = { text: 'Error al cargar los intentos', type: 'error' };
        setTimeout(() => this.message = null, 3000);
      }
    });
  }
}
