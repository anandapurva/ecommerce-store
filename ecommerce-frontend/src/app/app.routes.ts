import { Routes } from '@angular/router';
import { Login } from './modules/auth/login/login';
import { Register } from './modules/auth/register/register';
import { ProductList } from "./modules/products/product-list/product-list";
import { Cart } from "./modules/cart/cart/cart";
import { Checkout } from './modules/checkout/checkout';
import { Orders } from './modules/orders/orders';
import { AdminLayout } from './modules/admin/admin-layout/admin-layout';
import { AdminProducts } from './modules/admin/admin-products/admin-products';
import { AdminOrders } from './modules/admin/admin-orders/admin-orders';
import { AdminUsers } from './modules/admin/admin-users/admin-users';
import { OrderSuccess } from './modules/order-success/order-success';
import { Home } from './modules/pages/home/home';
export const routes: Routes = [
  // { path: '', redirectTo: 'products', pathMatch: 'full' },
  { path: '', component: Home},
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'products', component: ProductList },
  { path: 'cart', component: Cart },
  { path: 'checkout', component: Checkout }, 
  { path: 'orders', component: Orders },
  
  {
  path: 'admin',
  component: AdminLayout,
  children: [
    { path: 'products', component: AdminProducts },
    { path: 'orders', component: AdminOrders },
    { path: 'users', component: AdminUsers },
    { path: '', redirectTo: 'products', pathMatch: 'full' }
  ]
},


  { path: 'order-success', component: OrderSuccess}
  


];