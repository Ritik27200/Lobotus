import { apiClient } from './apiClient';

export interface GetClientsParams {
  subscription_id: string;
  EMPLOYEE_ID: string;
  offset?: number;
}

export interface GetAttendanceParams {
  USER_ID: string;
  FROM_DATE: string;
  TO_DATE: string;
}

export const ClientService = {
  getClients: async (params: GetClientsParams) => {
    const response = await apiClient.get('/clientlist/getclient', { params });
    return response.data;
  },
};

export const AttendanceService = {
  getDaywise: async (params: GetAttendanceParams) => {
    const response = await apiClient.get('/attendance/getdaywise', { params });
    return response.data;
  },
};
