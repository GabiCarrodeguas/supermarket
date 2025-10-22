
import { IViaCep } from '../models/IViaCep';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class ViaCepService {
  private baseUrl = 'https://viacep.com.br/ws';

  constructor(private http: HttpClient) {}

  getAddress(cep: string): Observable<IViaCep> {
    return this.http.get<IViaCep>(`${this.baseUrl}/${cep}/json`);
  }
}
