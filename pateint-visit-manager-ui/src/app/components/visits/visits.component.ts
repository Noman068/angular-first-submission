import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { VisitService } from '../../services/visit.service';
import { PatientService } from '../../services/patient.service';
import { DoctorService } from '../../services/doctor.service';
import { Visit, VisitCreateRequest } from '../../models/visit.model';
import { Patient } from '../../models/patient.model';
import { Doctor } from '../../models/doctor.model';

@Component({
  selector: 'app-visits',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './visits.component.html',
  styleUrls: ['./visits.component.scss']
})
export class VisitsComponent implements OnInit {
  visits: Visit[] = [];
  patients: Patient[] = [];
  doctors: Doctor[] = [];
  
  // Forms
  createVisitForm: FormGroup;
  searchForm: FormGroup;
  findVisitForm: FormGroup;
  updateVisitForm: FormGroup;
  deleteVisitForm: FormGroup;
  
  // State
  updateVisit: Visit | null = null;
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  
  visitTypes = [
    'Consultation',
    'Follow-up',
    'Emergency',
    'Routine Check',
    'Specialist',
    'Surgery',
    'Lab Test',
    'Imaging',
    'Therapy',
    'Other'
  ];

  constructor(
    private visitService: VisitService,
    private patientService: PatientService,
    private doctorService: DoctorService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.createVisitForm = this.fb.group({
      patientId: [0, [Validators.required, Validators.min(1)]],
      doctorId: [0, [Validators.required, Validators.min(1)]],
      visitDate: ['', [Validators.required]],
      visitType: ['', [Validators.required]],
      notes: [''],
      durationMinutes: [0, [Validators.required, Validators.min(1), Validators.max(480)]]
    });

    this.searchForm = this.fb.group({
      patientName: [''],
      doctorName: [''],
      date: [''],
      type: ['']
    });

    this.findVisitForm = this.fb.group({
      searchPatientName: ['', [Validators.required]]
    });

    this.updateVisitForm = this.fb.group({
      visitDate: ['', [Validators.required]],
      visitType: ['', [Validators.required]],
      notes: [''],
      durationMinutes: [0, [Validators.required, Validators.min(1), Validators.max(480)]]
    });

    this.deleteVisitForm = this.fb.group({
      deletePatientName: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadVisits();
    this.loadPatients();
    this.loadDoctors();
  }

  loadVisits(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.visitService.getAllVisits().subscribe({
      next: (data) => {
        this.visits = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading visits';
        this.isLoading = false;
      }
    });
  }

  loadPatients(): void {
    this.patientService.getAllPatients().subscribe({
      next: (data) => {
        this.patients = data;
      },
      error: (error) => {
        console.error('Error loading patients:', error);
      }
    });
  }

  loadDoctors(): void {
    this.doctorService.getAllDoctors().subscribe({
      next: (data) => {
        this.doctors = data;
      },
      error: (error) => {
        console.error('Error loading doctors:', error);
      }
    });
  }

  createVisit(): void {
    if (this.createVisitForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const visitData = this.createVisitForm.value;
    this.visitService.createVisit(visitData).subscribe({
      next: (visit) => {
        this.visits.push(visit);
        this.createVisitForm.reset();
        this.successMessage = 'Visit created successfully';
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error creating visit';
        this.isLoading = false;
      }
    });
  }

  findVisit(): void {
    if (this.findVisitForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const searchName = this.findVisitForm.get('searchPatientName')?.value;
    
    // Find visit by patient name
    const foundVisit = this.visits.find(v => 
      v.patientName?.toLowerCase().includes(searchName.toLowerCase())
    );

    if (foundVisit) {
      this.updateVisit = { ...foundVisit };
      this.updateVisitForm.patchValue({
        visitDate: foundVisit.visitDate,
        visitType: foundVisit.visitType,
        notes: foundVisit.notes || '',
        durationMinutes: foundVisit.durationMinutes
      });
      this.successMessage = 'Visit found';
    } else {
      this.errorMessage = 'Visit not found';
      this.updateVisit = null;
    }
    this.isLoading = false;
  }

  updateVisitDetails(): void {
    if (!this.updateVisit || this.updateVisitForm.invalid) {
      this.errorMessage = 'No visit selected for update';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const updateRequest: VisitCreateRequest = {
      patientId: this.updateVisit.patientId,
      doctorId: this.updateVisit.doctorId,
      visitDate: this.updateVisitForm.get('visitDate')?.value,
      visitType: this.updateVisitForm.get('visitType')?.value,
      notes: this.updateVisitForm.get('notes')?.value || '',
      durationMinutes: this.updateVisitForm.get('durationMinutes')?.value
    };

    this.visitService.updateVisit(this.updateVisit.id, updateRequest).subscribe({
      next: () => {
        const index = this.visits.findIndex(v => v.id === this.updateVisit!.id);
        if (index !== -1) {
          this.visits[index] = { ...this.updateVisit!, ...updateRequest };
        }
        this.successMessage = 'Visit updated successfully';
        this.updateVisit = null;
        this.findVisitForm.reset();
        this.updateVisitForm.reset();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error updating visit';
        this.isLoading = false;
      }
    });
  }

  deleteVisit(): void {
    if (this.deleteVisitForm.invalid) {
      return;
    }

    if (!confirm('Are you sure you want to delete this visit?')) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const deleteName = this.deleteVisitForm.get('deletePatientName')?.value;
    
    // Find visit by patient name
    const foundVisit = this.visits.find(v => 
      v.patientName?.toLowerCase().includes(deleteName.toLowerCase())
    );

    if (!foundVisit) {
      this.errorMessage = 'Visit not found';
      this.isLoading = false;
      return;
    }

    this.visitService.deleteVisit(foundVisit.id).subscribe({
      next: () => {
        this.visits = this.visits.filter(v => v.id !== foundVisit.id);
        this.successMessage = 'Visit deleted successfully';
        this.deleteVisitForm.reset();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error deleting visit';
        this.isLoading = false;
      }
    });
  }

  searchVisits(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const searchData = this.searchForm.value;
    this.visitService.searchVisits(
      searchData.patientName || undefined,
      searchData.doctorName || undefined,
      searchData.date || undefined,
      searchData.type || undefined
    ).subscribe({
      next: (data) => {
        this.visits = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error searching visits';
        this.isLoading = false;
      }
    });
  }

  clearSearch(): void {
    this.searchForm.reset();
    this.loadVisits();
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  formatDateTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString();
  }

  getPatientName(patientId: number): string {
    const patient = this.patients.find(p => p.id === patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown';
  }

  getDoctorName(doctorId: number): string {
    const doctor = this.doctors.find(d => d.id === doctorId);
    return doctor ? `${doctor.firstName} ${doctor.lastName}` : 'Unknown';
  }
}
