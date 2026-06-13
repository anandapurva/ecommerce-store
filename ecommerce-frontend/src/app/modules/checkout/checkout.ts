import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrls: ['./checkout.css']
})
export class Checkout implements OnInit {

  cartItems: any[] = [];
  total: number = 0;

  address: string = '';
  paymentMethod: string = 'COD'; // default
  isLoading: boolean = false;


  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private router: Router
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
      },
      error: (err) => console.error(err)
    });
  }

  calculateTotal() {
    this.total = this.cartItems.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);
  }

placeOrder() {

  if (!this.address) {
    alert('Enter address');
    return;
  }

  if (this.paymentMethod === 'ONLINE') {
    this.startPayment();
  } else {
    this.createOrder('COD');
  }
  this.cdr.detectChanges();
  this.router.navigate(['/orders']);
}
startPayment() {

  this.api.post('/orders/create-payment', {
    amount: this.total
  }).subscribe((order: any) => {

    const options: any = {
      key: 'rzp_test_ScgFNs9ON0NOWO', // 👈 from Razorpay
      amount: order.amount,
      currency: 'INR',
      name: 'My Shop',
      description: 'Order Payment',
      order_id: order.id,

      handler: (response: any) => {
        this.verifyPayment(response);
      },

      prefill: {
        name: 'User',
        email: 'user@email.com'
      },

      theme: {
        color: '#3399cc'
      }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  });
}

verifyPayment(response: any) {

  this.api.post('/orders/verify-payment', response)
    .subscribe((res: any) => {

      if (res.success) {
        alert('Payment Successful ✅');

        this.createOrder('ONLINE', response.razorpay_payment_id);
      } else {
        alert('Payment verification failed ❌');
      }

    });
}


createOrder(method: string, paymentId: string | null = null) {
 this.isLoading = true;
 this.cdr.detectChanges(); 
  const data = {
    address: this.address, 
    payment_method: method,
    payment_id: paymentId 
  };

  this.api.post('/orders', data).subscribe({
    next: (res: any) => {
      this.isLoading = false;
      this.cdr.detectChanges(); 
      alert('Order placed successfully 🎉');

      console.log("ORDER:", res);

       this.router.navigate(['/order-success'], {
        queryParams: { id: res.orderId }
      });
    },

    error: (err) => {
      console.error(err);
      alert(err.error?.message || 'Order failed');
    }
  });
}


handlePaymentSuccess() {

  alert('Payment Successful ✅');

  this.createOrder('ONLINE');
}

handlePaymentFailure() {
  alert('Payment Failed ❌');

}




}
