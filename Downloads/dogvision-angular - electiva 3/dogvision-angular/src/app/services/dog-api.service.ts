import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PredictResponse, HealthResponse } from '../models/prediction.model';

@Injectable({ providedIn: 'root' })
export class DogApiService {

  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  health(): Observable<HealthResponse> {
    return this.http.get<HealthResponse>(`${this.base}/health`);
  }

  predict(file: File): Observable<PredictResponse> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http.post<PredictResponse>(`${this.base}/predict`, form);
  }

  /** Retorna la lista completa de razas del modelo */
  getClasses(): Observable<{ classes: string[]; count: number }> {
    return this.http.get<{ classes: string[]; count: number }>(`${this.base}/classes`);
  }

  getMetrics(): Observable<any> {
    return this.http.get<any>(`${this.base}/metrics`);
  }
}
