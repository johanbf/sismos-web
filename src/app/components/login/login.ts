import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { AuthService, LoginRequest, User } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  loginForm: FormGroup;
  hidePassword = true;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const credentials: LoginRequest = this.loginForm.value;
      
      this.authService.login(credentials).subscribe({
        next: (response) => {
          this.isLoading = false;
          console.log('Respuesta del login:', response);
          
          if (response.data.token) {
            // Guardar token con su fecha de expiración
            this.authService.setToken(response.data.token, response.data.expires_in);
            console.log('Token guardado:', response.data.token);
            console.log('Token expira en:', response.data.expires_in, 'segundos');
            
            // Guardar información del usuario si está disponible
            if (response.data.user) {
              this.authService.setUser(response.data.user);
              console.log('Usuario guardado:', response.data.user);
            } else {
              // Si no viene información del usuario, crear un objeto por defecto
              const defaultUser: User = {
                id: 1,
                name: 'Usuario del Sistema',
                email: credentials.email,
                email_verified_at: null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              };
              this.authService.setUser(defaultUser);
              console.log('Usuario por defecto guardado:', defaultUser);
            }
            
            this.snackBar.open('Inicio de sesión exitoso', 'Cerrar', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top'
            });
            
            console.log('Intentando navegar a /dashboard');
            this.router.navigate(['/dashboard']).then(success => {
              console.log('Navegación exitosa:', success);
            }).catch(error => {
              console.error('Error en navegación:', error);
            });
          } else {
            console.log('No se recibió token en la respuesta');
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.snackBar.open('Error al iniciar sesión. Verifica tus credenciales.', 'Cerrar', {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
          console.error('Error de login:', error);
        }
      });
    }
  }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }

  testLogin() {
    console.log('🧪 Iniciando login de prueba...');
    
    // Simular una respuesta exitosa con la estructura correcta
    const mockResponse = {
      success: true,
      message: 'Login exitoso',
      data: {
        user: {
          id: 1,
          name: 'Usuario de Prueba',
          email: 'test@ejemplo.com',
          email_verified_at: null,
          created_at: '2024-01-01T00:00:00.000000Z',
          updated_at: '2024-01-01T00:00:00.000000Z'
        },
        token: 'mock-token-12345',
        token_type: 'bearer',
        expires_in: 3600
      }
    };

    // Simular el proceso de login
    this.authService.setToken(mockResponse.data.token, mockResponse.data.expires_in);
    this.authService.setUser(mockResponse.data.user);
    
    console.log('🧪 Token simulado guardado:', mockResponse.data.token);
    console.log('🧪 Usuario simulado guardado:', mockResponse.data.user);
    
    this.snackBar.open('Login de prueba exitoso', 'Cerrar', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top'
    });
    
    console.log('🧪 Intentando navegar a /dashboard');
    this.router.navigate(['/dashboard']).then(success => {
      console.log('🧪 Navegación exitosa:', success);
    }).catch(error => {
      console.error('🧪 Error en navegación:', error);
    });
  }
}
