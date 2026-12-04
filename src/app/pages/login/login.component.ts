import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { LucideArrowRight, LucideLeaf, LucideLoaderCircle, LucideLock, LucideDynamicIcon, LucideMail, LucideScissors, LucideShieldCheck, LucideSparkles } from '@lucide/angular';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, LucideDynamicIcon],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);

  readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] })
  });

  readonly LogoIcon = LucideSparkles;
  readonly MailIcon = LucideMail;
  readonly LockIcon = LucideLock;
  readonly ArrowIcon = LucideArrowRight;
  readonly SpinnerIcon = LucideLoaderCircle;
  readonly ShieldIcon = LucideShieldCheck;
  readonly LeafIcon = LucideLeaf;
  readonly ScissorsIcon = LucideScissors;

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Sesión iniciada correctamente');
        this.router.navigate(['/dashboard']);
      },
      error: (error: HttpErrorResponse) => {
        this.loading.set(false);
        this.toast.error(this.errorMessage(error));
      }
    });
  }

  private errorMessage(error: HttpErrorResponse): string {
    const body = error.error as { error?: string } | null;
    return body?.error ?? 'No pudimos conectar con el servidor. Intenta nuevamente.';
  }
}
