import { ChangeDetectorRef, Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../app/core/services/api';
import { CartService } from './core/services/cart';

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, CommonModule, RouterModule], 
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})

export class App {
  showDropdown = false;
  cartCount: number = 0;
  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private cartService: CartService,
  ) {}

ngOnInit() {
  this.loadCartCount();
  this.cartService.cartCount$.subscribe(count => {
    console.log('APP RECEIVED:', count);
    this.cartCount = count;
    this.cdr.detectChanges();
  });
}

loadCartCount() {
  this.api.get('/cart/count').subscribe({
    next: (res: any) => {

      const count = Number(res.count);

      this.cartCount = count;
      this.cartService.updateCount(count);
      this.cdr.detectChanges();
    }
  });
}

toggleDropdown() {
  this.showDropdown = !this.showDropdown;
}

isLoggedIn(): boolean {
  return !!localStorage.getItem('token');
}

logout() {
  localStorage.removeItem('token');
  this.showDropdown = false;
  alert('Logged out');
}

getUser() {
  return JSON.parse(localStorage.getItem('user') || 'null');
}
}