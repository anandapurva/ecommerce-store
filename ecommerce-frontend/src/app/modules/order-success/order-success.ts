import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-success.html',
  styleUrls: ['./order-success.css']
})
export class OrderSuccess implements OnInit {

  order: any;

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  // ngOnInit(): void {
  //   const orderId = this.route.snapshot.queryParamMap.get('id');

  //   this.api.get(`/orders/${orderId}`).subscribe((res: any) => {
  //     this.order = res;
  //   });
  // }

  ngOnInit(): void {

  const orderId = this.route.snapshot.queryParamMap.get('id');

  console.log("ORDER ID:", orderId); // 👈 DEBUG

  this.api.get(`/orders/${orderId}`).subscribe({
    next: (res: any) => {
      console.log("ORDER DATA:", res); // 👈 DEBUG
      this.order = res;
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error("ERROR:", err); // 👈 DEBUG
    }
  });
}

}
