import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {


name: string = '';
email: string = '';
password: string = '';

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}


  register() {

  if (!this.name || !this.email || !this.password) {
    alert('All fields required');
    return;
  }

  this.api.post('/auth/register', {
    name: this.name,
    email: this.email,
    password: this.password
  }).subscribe({
    next: (res: any) => {

      // 🔥 AUTO LOGIN
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));

      alert('Registered & Logged in 🎉');

      this.router.navigate(['/']); // go to home
    },

    error: (err) => {
      alert(err.error?.message || 'Register failed');
    }
  });
}


}
