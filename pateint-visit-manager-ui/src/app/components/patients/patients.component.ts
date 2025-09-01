import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { PatientService } from '../../services/patient.service';
import { Patient, PatientCreateRequest } from '../../models/patient.model';
import { InputDirective } from '../../directives/input.directive';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [ReactiveFormsModule, InputDirective],
  templateUrl: './patients.component.html',
  styleUrls: ['./patients.component.scss']
})
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  patientForm: FormGroup;
  isAddingPatient: boolean = false;
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private patientService: PatientService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.patientForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      phone: [''],
      email: ['', [Validators.email]]
    });
  }

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.isLoading = true;
    this.patientService.getAllPatients().subscribe({
      next: (data) => {
        this.patients = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading patients';
        this.isLoading = false;
      }
    });
  }

  addPatient(): void {
    if (this.patientForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const patientData = this.patientForm.value;
    this.patientService.createPatient(patientData).subscribe({
      next: (patient) => {
        this.patients.push(patient);
        this.resetForm();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error adding patient';
        this.isLoading = false;
      }
    });
  }

  deletePatient(id: number): void {
    if (confirm('Are you sure you want to delete this patient?')) {
      this.patientService.deletePatient(id).subscribe({
        next: () => {
          this.patients = this.patients.filter(p => p.id !== id);
        },
        error: (error) => {
          this.errorMessage = 'Error deleting patient';
        }
      });
    }
  }

  resetForm(): void {
    this.patientForm.reset();
    this.isAddingPatient = false;
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
