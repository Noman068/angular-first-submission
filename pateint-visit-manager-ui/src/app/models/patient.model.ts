export interface Patient {
  id: number;
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
}

export interface PatientCreateRequest {
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
}
