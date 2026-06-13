import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-products.html',
  styleUrls: ['./admin-products.css']
})
export class AdminProducts {

  products: any[] = [];

  name = '';
  description = '';
  price = 0;
  stock = 0;
  category = '';

  selectedFile!: File;

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
) {}

  ngOnInit() {
    this.loadProducts();
  }


  loadProducts() {
  this.api.get('/products').subscribe((res: any) => {
    console.log('PRODUCT API RESPONSE:', res);

    this.products = Array.isArray(res) ? res : res.products;

    this.cdr.detectChanges(); 
  });
}

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  addProduct() {
    console.log('ADD PRODUCT CLICKED');
    const formData = new FormData();

    formData.append('name', this.name);
    formData.append('description', this.description);
    formData.append('price', this.price.toString());
    formData.append('stock', this.stock.toString());
    formData.append('category', this.category);
    formData.append('image', this.selectedFile);

   this.api.post('/products', formData).subscribe({
  next: (res) => {
    alert('Product Added');
    this.loadProducts();
  },
  error: (err) => {
    console.log('FULL ERROR:', err);
  }
});
  }

  deleteProduct(id: number) {
  console.log('DELETE ID:', id);

  this.api.delete(`/products/${id}`).subscribe({
    next: (res) => {
      console.log('DELETE SUCCESS:', res);
      this.loadProducts();
    },
    error: (err) => {
      console.log('DELETE ERROR:', err);
    }
  });
}


}