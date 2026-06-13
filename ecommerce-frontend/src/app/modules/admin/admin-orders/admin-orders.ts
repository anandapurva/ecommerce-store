import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../..//core/services/api';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-orders.html',
  styleUrls: ['./admin-orders.css']
})
export class AdminOrders implements OnInit {

  orders: any[] = [];

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders() {
  this.api.get('/orders/admin').subscribe({
    next: (res: any) => {
      console.log("ADMIN ORDERS:", res); 
      this.orders = res;
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error("ADMIN ERROR:", err);
    }
  });
}

  updateStatus(orderId: number, status: string) {
    this.api.put(`/orders/status/${orderId}`, { status }).subscribe(() => {

      this.orders = this.orders.map(o => {
        if (o.id === orderId) {
          return { ...o, status };
        }
        return o;
      });
      this.cdr.detectChanges();
    });
  }

  handleReturn(orderId: number, action: string) {
    this.api.put(`/orders/admin/return/${orderId}`, { action }).subscribe(() => {
      this.orders = this.orders.map(o => {
        if (o.id === orderId) {
          return { ...o, return_status: action };
        }
        return o;
      });
    this.cdr.detectChanges();
    });
  }

  trackById(index: number, item: any) {
  return item.id;
}
}