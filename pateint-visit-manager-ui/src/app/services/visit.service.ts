import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Visit, VisitCreateRequest } from '../models/visit.model';

@Injectable({
  providedIn: 'root'
})
export class VisitService {
  private apiUrl = '/api/visits';

  constructor(private http: HttpClient) { }

  getAllVisits(): Observable<Visit[]> {
    return this.http.get<Visit[]>(this.apiUrl);
  }

  getVisitById(id: number): Observable<Visit> {
    return this.http.get<Visit>(`${this.apiUrl}/${id}`);
  }

  createVisit(visit: VisitCreateRequest): Observable<Visit> {
    return this.http.post<Visit>(this.apiUrl, visit);
  }

  updateVisit(id: number, visit: VisitCreateRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, visit);
  }

  deleteVisit(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  searchVisits(patientName?: string, doctorName?: string, date?: string, type?: string): Observable<Visit[]> {
    let params = '';
    if (patientName) params += `patientName=${patientName}&`;
    if (doctorName) params += `doctorName=${doctorName}&`;
    if (date) params += `date=${date}&`;
    if (type) params += `type=${type}&`;
    
    if (params) {
      params = '?' + params.slice(0, -1); // Remove last &
    }
    
    return this.http.get<Visit[]>(`${this.apiUrl}${params}`);
  }
}
