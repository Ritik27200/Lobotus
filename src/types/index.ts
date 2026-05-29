export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  CompanyList: undefined;
  Attendance: undefined;
};

export interface User {
  employeeId: string;
  subscriptionId: string;
  userId: string;
}

export interface Client {
  COMPANY_NAME: string;
  CLIENT_DETAILS: string;
  STATUS: string;
  CLIENT_ID?: string;
  // Based on standard API structure
}

export interface AttendanceDay {
  ATTENDANCE_DATE: string;
  STATUS: string;
  // based on standard attendance
}
