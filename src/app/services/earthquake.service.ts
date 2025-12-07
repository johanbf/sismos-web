import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface EarthquakeFeature {
  type: string;
  id: number;
  geometry: {
    type: string;
    coordinates: [number, number]; // [longitud, latitud]
  };
  properties: {
    objectid: number;
    fecha: string | null;
    hora: string | null;
    lat: number | null;
    lon: number | null;
    prof: number | null;
    ref: string | null;
    int_: string;
    negprof: number | null;
    profundidad: number | null;
    sentido: string;
    magnitud: number;
    departamento: string | null;
    ultimo: string | null;
    fechaevento: string | null;
    reporte: string | null;
    mag: string;
    code: string | null;
    coordenadas: {
      longitud: number;
      latitud: number;
    };
    ubicacion_completa: string;
    intensidad_interpretada: string;
  };
}

export interface EarthquakeResponse {
  success: boolean;
  data: {
    type: string;
    features: EarthquakeFeature[];
    exceededTransferLimit: boolean;
    properties: {
      exceededTransferLimit: boolean;
    };
    metadata: {
      total_features: number;
      processed_at: string;
      source: string;
    };
  };
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class EarthquakeService {
  private baseUrl = environment.apiUrl + '/api/earthquakes';

  constructor(private http: HttpClient) {}

  getEarthquakes(
    outFields: string = '*',
    f: string = 'geojson',
    where?: string,
    orderByFields?: string,
    resultRecordCount?: number,
    returnGeometry?: boolean
  ): Observable<EarthquakeResponse> {
    let params = new HttpParams()
      .set('outFields', outFields)
      .set('f', f);

    if (where) {
      params = params.set('where', where);
    }

    if (orderByFields) {
      params = params.set('orderByFields', orderByFields);
    }

    if (resultRecordCount) {
      params = params.set('resultRecordCount', resultRecordCount.toString());
    }

    if (returnGeometry !== undefined) {
      params = params.set('returnGeometry', returnGeometry.toString());
    }

    return this.http.get<EarthquakeResponse>(this.baseUrl, { params });
  }

  getEarthquakesByDateRange(daysBack: number = 30): Observable<EarthquakeResponse> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - daysBack);

    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];

    const where = `fecha BETWEEN DATE '${startDateStr}' AND DATE '${endDateStr}'`;
    
    return this.getEarthquakes(
      '*',
      'geojson',
      where,
      'fechaevento DESC',
      50,
      true
    );
  }

  getEarthquakesByFilters(
    startDate?: Date,
    endDate?: Date,
    department?: string
  ): Observable<EarthquakeResponse> {
    let whereConditions: string[] = [];

    // Si hay departamento seleccionado, debe ir primero
    if (department && department.trim() !== '') {
      // Escapar comillas simples en el nombre del departamento y convertir a mayúsculas
      const escapedDepartment = department.replace(/'/g, "''").toUpperCase();
      whereConditions.push(`departamento='${escapedDepartment}'`);
    }

    // Luego la condición de fecha
    if (startDate && endDate) {
      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];
      whereConditions.push(`fecha BETWEEN DATE '${startDateStr}' AND DATE '${endDateStr}'`);
    }

    // Solo agregar la condición de que departamento no sea nulo si hay departamento seleccionado
    if (department && department.trim() !== '') {
      whereConditions.push('departamento IS NOT NULL');
    }

    // Unir todas las condiciones con AND
    // Formato con departamento: "departamento='LIMA' AND fecha BETWEEN DATE '2025-10-23' AND DATE '2025-11-22' AND departamento IS NOT NULL"
    // Formato sin departamento: "fecha BETWEEN DATE '2025-10-23' AND DATE '2025-11-22'"
    const where = whereConditions.length > 0 ? whereConditions.join(' AND ') : undefined;
    
    return this.getEarthquakes(
      '*',
      'geojson',
      where,
      'fechaevento DESC',
      50,
      true
    );
  }
}
