import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api';
import { RouterModule } from '@angular/router';
import { CartService } from '../../../core/services/cart';
import { ChangeDetectorRef } from '@angular/core';
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit {

  products: any[] = [];

  banners = [
    'assets/banner1.png',
    'assets/banner2.png',
    'assets/banner3.png'
  ];

  currentBanner = 0;

  constructor(
    private api: ApiService,
    private cartService: CartService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('HOME COMPONENT LOADED');
    this.loadProducts();
    this.startSlider();
  }

  loadProducts() {
    this.api.get('/products').subscribe((res: any) => {
      this.products = res;
    });
  }

  startSlider() {
    setInterval(() => {
      this.currentBanner =
        (this.currentBanner + 1) % this.banners.length;
          this.cdr.detectChanges();
    }, 5000);
  }

addToCart(product: any) {

  console.log('ADD CLICKED', product);

  this.api.post('/cart', {
    product_id: product.id,
    quantity: 1
  }).subscribe({

    next: () => {

      console.log('POST SUCCESS');

      this.api.get('/cart/count').subscribe((res: any) => {

        console.log('COUNT AFTER ADD:', res);

        this.cartService.updateCount(Number(res.count));

      });

    },

    error: (err) => {
      console.log('POST ERROR:', err);
    }

  });
}

selectedCategory: string = 'ALL';
searchTerm: string = '';
categories = [
  { value: 'ALL', name: 'All', icon: '🛍️' },
  { value: 'MEN', name: 'Men', icon: '👕' },
  { value: 'WOMEN', name: 'Women', icon: '👗' },
  { value: 'ELECTRONICS', name: 'Electronics', icon: '💻' },
  { value: 'ACCESSORIES', name: 'Accessories', icon: '⌚' }
];

get filteredProducts() {
  return this.products.filter(p => {

    const matchCategory =
      this.selectedCategory === 'ALL' ||
      p.category === this.selectedCategory;

    const matchSearch =
      p.name.toLowerCase().includes(this.searchTerm.toLowerCase());

    return matchCategory && matchSearch;
  });
}



}

