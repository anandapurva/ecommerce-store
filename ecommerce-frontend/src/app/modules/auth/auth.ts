import { Injectable } from '@angular/core';
import { ApiService } from '../../core/services/api';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private api: ApiService) {}

  login(data: any) {
    return this.api.post('/auth/login', data);
  }

  register(data: any) {
    return this.api.post('/auth/register', data);
  }
}