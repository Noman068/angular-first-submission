export interface Visit {
  id: number;
  patientId: number;
  doctorId: number;
  visitDate: string;
  visitType: string;
  notes?: string;
  durationMinutes: number;
  fee: number;
  patientName?: string;
  doctorName?: string;
}

export interface VisitCreateRequest {
  patientId: number;
  doctorId: number;
  visitDate: string;
  visitType: string;
  notes?: string;
  durationMinutes: number;
}
