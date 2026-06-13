import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api';
import { ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../../../core/services/cart';
@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart implements OnInit {

  cartItems: any[] = [];
  total: number = 0;

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart() {
    this.api.get('/cart').subscribe({
      next: (res: any) => {
        this.cartItems = res;
        this.calculateTotal();
        this.cdr.detectChanges();
        console.log("CART RESPONSE:", res);
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

 calculateTotal() {
  this.total = this.cartItems.reduce((sum, item) => {
    return sum + (Number(item.price) * item.quantity);
  }, 0);
  }

  increaseQty(item: any) {

    const oldQty = item.quantity;
    const newQty = oldQty + 1;

    // ✅ optimistic update (instant UI)
    item.quantity = newQty;
    this.calculateTotal();

    this.api.put('/cart', {
      product_id: item.product_id,
      quantity: newQty
    }).subscribe({
      next: () => {
        // success → nothing to do
      },
      error: () => {
        // rollback if API fails
        item.quantity = oldQty;
        this.calculateTotal();
      }
    });
  }

  decreaseQty(item: any) {

    if (item.quantity === 1) return;

    const oldQty = item.quantity;
    const newQty = oldQty - 1;

    // ✅ optimistic update
    item.quantity = newQty;
    this.calculateTotal();

    this.api.put('/cart', {
      product_id: item.product_id,
      quantity: newQty
    }).subscribe({
      next: () => {},
      error: () => {
        item.quantity = oldQty;
        this.calculateTotal();
      }
    });
  }

  removeItem(item: any) {
  this.api.delete(`/cart/${item.id}`).subscribe({
    next: () => {

      // Remove locally
      this.cartItems = this.cartItems.filter(i => i.id !== item.id);

      // Recalculate total
      this.calculateTotal();

      // Refresh navbar count
      this.api.get('/cart/count').subscribe((res: any) => {
        this.cartService.updateCount(Number(res.count));
      });

      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error(err);
    }
  });
}

goToCheckout() {
  this.router.navigate(['/checkout']);
}
}