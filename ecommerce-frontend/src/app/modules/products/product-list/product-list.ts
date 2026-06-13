import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api';
import { CartService } from '../../../core/services/cart';
import { ChangeDetectorRef } from '@angular/core';
@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList implements OnInit {

  products: any[] = [];

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.getProducts(); 
  }

  getProducts() {
  this.api.get('/products').subscribe({
    next: (res: any) => {

      console.log("FULL RESPONSE:", JSON.stringify(res));
      this.products = res;
      this.cdr.detectChanges();

    },
    error: (err) => {
      console.error("ERROR:", err);
    }
  });
}

addToCart(product: any) {

  const data = {
    product_id: product.id,
    quantity: 1
  };

  this.api.post('/cart', data).subscribe({
    next: (res: any) => {

      alert('Added to cart 🛒');

      // Refresh navbar count
      this.api.get('/cart/count').subscribe((countRes: any) => {

        console.log('COUNT AFTER ADD:', countRes);

        this.cartService.updateCount(Number(countRes.count));

      });

    },
    error: (err) => {
      console.error(err);
      alert(err.error?.message || 'Failed to add to cart');
    }
  });

}

}