import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Department {
  id: number;
  name: string;
  code?: string;
}

export interface DepartmentSearchResponse {
  success: boolean;
  data: Department[];
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {
  private baseUrl = environment.apiUrl + '/api/departments';

  constructor(private http: HttpClient) {}

  search(name: string): Observable<DepartmentSearchResponse> {
    const params = new HttpParams().set('name', name);
    return this.http.get<DepartmentSearchResponse>(`${this.baseUrl}/search`, { params });
  }
}

