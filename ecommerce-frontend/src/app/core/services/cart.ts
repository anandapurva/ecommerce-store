import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private cartCountSource = new BehaviorSubject<number>(0);

  cartCount$ = this.cartCountSource.asObservable();

  updateCount(count: number) {
    console.log('SERVICE UPDATE:', count);
    this.cartCountSource.next(count);
  }
}