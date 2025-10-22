import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IProduct } from '../models/IProduct';
import { IResult } from '../models/IResult';
import { IViaCep } from '../models/IViaCep';

@Injectable({
  providedIn: 'root'
})
export class Produto {
  private apiUrl = 'https://localhost:7053/supermarket'; // URL da sua API
  private baseUrl = 'https://viacep.com.br/ws';

  constructor(private http: HttpClient) { }



  getProducts(): Observable<IResult> {
    return this.http.get<IResult>(`${this.apiUrl}/GetProducts`);
  }

  getProductById(id: number): Observable<IProduct> {
    return this.http.get<IProduct>(`${this.apiUrl}/GetProductById?id=${id}`);
  }

  addProduct(product: IProduct): Observable<IResult> {
    return this.http.post<IResult>(`${this.apiUrl}/AddProduct`, product);
  }

  updateProduct(product: IProduct): Observable<IResult> {
    return this.http.put<IResult>(`${this.apiUrl}/UpdateProduct`, product);
  }

  deleteProduct(id: number): Observable<IResult> {
    return this.http.delete<IResult>(`${this.apiUrl}/DeleteProduct?idProduct=${id}`);
  }


  getAddress(cep: string): Observable<IViaCep> {
    return this.http.get<IViaCep>(`${this.baseUrl}/${cep}/json`);
  }

  

}

