import { Component, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../services/login.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm: FormGroup;

  readonly isLoading = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly esModoRegistro = signal(false);

  readonly tituloTipeado = signal('');
  private readonly textoCompleto = '¡BIENVENIDO A JVNS VIDA CON PROPOSITO!';
  private typingTimeout: any;

  private readonly MIN_LOADING_MS = 500;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private route: ActivatedRoute
  ) {
    this.loginForm = this.fb.group({
      userName: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  ngOnInit(): void {
    this.iniciarEfectoTipeoLoop();
  }

  ngOnDestroy(): void {
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }
  }

  private iniciarEfectoTipeoLoop(): void {
    let index = 0;

    const escribir = () => {
      if (index <= this.textoCompleto.length) {
        this.tituloTipeado.set(this.textoCompleto.substring(0, index));
        index++;
        this.typingTimeout = setTimeout(escribir, 60);
      } else {
        this.typingTimeout = setTimeout(() => {
          index = 0;
          escribir();
        }, 3000);
      }
    };

    escribir();
  }

  toggleModo(): void {
    this.esModoRegistro.set(!this.esModoRegistro());
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  private hideLoadingSmooth(startTime: number): void {
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(this.MIN_LOADING_MS - elapsed, 0);
    setTimeout(() => this.isLoading.set(false), remaining);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const credentials = this.loginForm.value;
    const startTime = Date.now();

    if (this.esModoRegistro()) {
      this.authService.registro(credentials)
        .pipe(finalize(() => this.hideLoadingSmooth(startTime)))
        .subscribe({
          next: () => {
            this.successMessage.set('¡Usuario creado con éxito! Ya podés ingresar.');
            this.esModoRegistro.set(false);
            this.loginForm.reset();
          },
          error: (err) => {
            this.errorMessage.set(
              err.name === 'TimeoutError'
                ? 'El servidor no respondió a tiempo. Intentá de nuevo.'
                : (err.error?.mensaje || 'Error al registrar el usuario.')
            );
          }
        });
    } else {
      this.authService.login(credentials)
        .pipe(finalize(() => this.hideLoadingSmooth(startTime)))
        .subscribe({
          next: (res) => {
            if (res.token) {
              localStorage.setItem('jwt_token', res.token);
              localStorage.setItem('user_role', res.rol ?? '');
            }

            const esAdmin = res.rol === 'ADMIN' || res.rol === 'ROLE_ADMIN';
            this.router.navigate([esAdmin ? '/admin/usuarios' : '/home']);
          },
          error: (err) => {
            this.errorMessage.set(
              err.name === 'TimeoutError'
                ? 'El servidor no respondió a tiempo. Intentá de nuevo.'
                : (err.error?.mensaje || 'Usuario o contraseña incorrectos.')
            );
          }
        });
    }
  }
}