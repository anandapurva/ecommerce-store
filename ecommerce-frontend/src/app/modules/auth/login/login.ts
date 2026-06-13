import { ChangeDetectorRef, Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from "../auth";
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {

  email = '';
  password = '';
  showPassword: boolean = false;
  emailError: string = '';
  passwordError: string = '';
  loginError: string = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  login() {

  this.emailError = '';
  this.passwordError = '';
  this.loginError = '';
  let valid = true;

  // EMAIL VALIDATION
  if (!this.email) {
    this.emailError = 'Email is required';
    valid = false;
  } else if (!this.email.includes('@')) {
    this.emailError = 'Invalid email';
    valid = false;
  }

  // PASSWORD VALIDATION
  if (!this.password) {
    this.passwordError = 'Password is required';
    valid = false;
  } else if (this.password.length < 6) {
    this.passwordError = 'Minimum 6 characters required';
    valid = false;
  }

  if (!valid) return;

  // API CALL
  this.api.post('/auth/login', {
    email: this.email,
    password: this.password
  }).subscribe({
    next: (res: any) => {
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      this.router.navigate(['/']);
    },
    error: (err) => {
      this.loginError =
      err.error?.message || 'Invalid email or password';

    this.cdr.detectChanges();
}
  });
}


  togglePassword() {
  this.showPassword = !this.showPassword;
}
}
