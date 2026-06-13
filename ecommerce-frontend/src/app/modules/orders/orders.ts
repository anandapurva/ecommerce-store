import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.html',
  styleUrls: ['./orders.css']
})
export class Orders implements OnInit {

  orders: any[] = [];

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders() {
    this.api.get('/orders/my').subscribe({
      next: (res: any) => {
        console.log("ORDERS:", res);
        this.orders = res;
        this.cdr.detectChanges();
      },
      error: (err:any) => {
        console.error(err);
      }
    });
  }

  cancelOrder(orderId: number) {

  this.api.put(`/orders/cancel/${orderId}`, {}).subscribe({
    next: () => {

      alert('Order cancelled successfully');

      this.orders = this.orders.map(order => {
        if (order.id === orderId) {
          return { ...order, status: 'CANCELLED' };
        }
        return order;
      });

      this.cdr.detectChanges(); // 👈 FORCE UI UPDATE
      console.log(orderId);

    },
    error: (err) => {
      console.error(err);
      alert(err.error?.message || 'Cancel failed');
    }
  });
}

 requestReturn(orderId: number) {

  this.api.put(`/orders/return/${orderId}`, {}).subscribe({
    next: () => {

      alert('Return request submitted');

      // update UI instantly
      this.orders = this.orders.map(order => {
        if (order.id === orderId) {
          return { ...order, return_status: 'REQUESTED' };
        }
        return order;
      });
this.cdr.detectChanges();
    },
    error: (err) => {
      alert(err.error?.message || 'Return failed');
    }
  });
}
}