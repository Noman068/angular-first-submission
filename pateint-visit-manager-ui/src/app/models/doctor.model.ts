export interface Doctor {
  id: number;
  firstName: string;
  lastName: string;
  specialty?: string;
}

export interface DoctorCreateRequest {
  firstName: string;
  lastName: string;
  specialty?: string;
}
