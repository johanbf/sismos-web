import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserActivityRequest {
  activity_type: string;
  activity_data: string;
}

export interface UserActivityResponse {
  success: boolean;
  message: string;
  data?: any;
}

export interface UserActivity {
  id: number;
  user_id: number;
  user?: {
    id: number;
    name: string;
    email: string;
  };
  activity_type: string;
  activity_data: string | object;
  created_at: string;
  updated_at: string;
}

export interface UserActivitiesListResponse {
  success: boolean;
  message: string;
  data?: UserActivity[];
}

@Injectable({
  providedIn: 'root'
})
export class UserActivityService {
  private baseUrl = environment.apiUrl + '/api/user-activities';

  constructor(private http: HttpClient) {}

  logActivity(activityType: string, activityData: string): Observable<UserActivityResponse> {
    const body: UserActivityRequest = {
      activity_type: activityType,
      activity_data: activityData
    };

    return this.http.post<UserActivityResponse>(this.baseUrl, body);
  }

  getActivities(
    startDate?: Date | null,
    endDate?: Date | null,
    userId?: number | null
  ): Observable<UserActivitiesListResponse> {
    let params = new HttpParams();

    if (startDate) {
      params = params.set('start_date', startDate.toISOString().split('T')[0]);
    }

    if (endDate) {
      params = params.set('end_date', endDate.toISOString().split('T')[0]);
    }

    if (userId) {
      params = params.set('user_id', userId.toString());
    }

    return this.http.get<UserActivitiesListResponse>(this.baseUrl, { params });
  }
}

