import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DoctorService } from '../../services/doctor.service';
import { Doctor, DoctorCreateRequest } from '../../models/doctor.model';
import { InputDirective } from '../../directives/input.directive';

@Component({
  selector: 'app-doctors',
  standalone: true,
  imports: [ReactiveFormsModule, InputDirective],
  templateUrl: './doctors.component.html',
  styleUrls: ['./doctors.component.scss']
})
export class DoctorsComponent implements OnInit {
  doctors: Doctor[] = [];
  
  // Forms
  addDoctorForm: FormGroup;
  findDoctorForm: FormGroup;
  updateDoctorForm: FormGroup;
  deleteDoctorForm: FormGroup;
  
  // State
  updateDoctor: Doctor | null = null;
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private doctorService: DoctorService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.addDoctorForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      specialty: ['']
    });

    this.findDoctorForm = this.fb.group({
      searchDoctorName: ['', [Validators.required]]
    });

    this.updateDoctorForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      specialty: ['']
    });

    this.deleteDoctorForm = this.fb.group({
      deleteDoctorName: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadDoctors();
  }

  loadDoctors(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.doctorService.getAllDoctors().subscribe({
      next: (data) => {
        this.doctors = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading doctors';
        this.isLoading = false;
      }
    });
  }

  addDoctor(): void {
    if (this.addDoctorForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const doctorData = this.addDoctorForm.value;
    this.doctorService.createDoctor(doctorData).subscribe({
      next: (doctor) => {
        this.doctors.push(doctor);
        this.addDoctorForm.reset();
        this.successMessage = 'Doctor added successfully';
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error adding doctor';
        this.isLoading = false;
      }
    });
  }

  findDoctor(): void {
    if (this.findDoctorForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const searchName = this.findDoctorForm.get('searchDoctorName')?.value;
    
    // Find doctor by full name
    const [firstName, lastName] = searchName.split(' ');
    if (!firstName || !lastName) {
      this.errorMessage = 'Please enter full name (first and last name)';
      this.isLoading = false;
      return;
    }

    const foundDoctor = this.doctors.find(d => 
      d.firstName.toLowerCase() === firstName.toLowerCase() && 
      d.lastName.toLowerCase() === lastName.toLowerCase()
    );

    if (foundDoctor) {
      this.updateDoctor = { ...foundDoctor };
      this.updateDoctorForm.patchValue({
        firstName: foundDoctor.firstName,
        lastName: foundDoctor.lastName,
        specialty: foundDoctor.specialty || ''
      });
      this.successMessage = 'Doctor found';
    } else {
      this.errorMessage = 'Doctor not found';
      this.updateDoctor = null;
    }
    this.isLoading = false;
  }

  updateDoctorDetails(): void {
    if (!this.updateDoctor || this.updateDoctorForm.invalid) {
      this.errorMessage = 'No doctor selected for update';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const updateRequest: DoctorCreateRequest = this.updateDoctorForm.value;

    this.doctorService.updateDoctor(this.updateDoctor.id, updateRequest).subscribe({
      next: () => {
        const index = this.doctors.findIndex(d => d.id === this.updateDoctor!.id);
        if (index !== -1) {
          this.doctors[index] = { ...this.updateDoctor!, ...updateRequest };
        }
        this.successMessage = 'Doctor updated successfully';
        this.updateDoctor = null;
        this.findDoctorForm.reset();
        this.updateDoctorForm.reset();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error updating doctor';
        this.isLoading = false;
      }
    });
  }

  deleteDoctor(): void {
    if (this.deleteDoctorForm.invalid) {
      return;
    }

    if (!confirm('Are you sure you want to delete this doctor?')) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const deleteName = this.deleteDoctorForm.get('deleteDoctorName')?.value;
    
    // Find doctor by full name
    const [firstName, lastName] = deleteName.split(' ');
    if (!firstName || !lastName) {
      this.errorMessage = 'Please enter full name (first and last name)';
      this.isLoading = false;
      return;
    }

    const foundDoctor = this.doctors.find(d => 
      d.firstName.toLowerCase() === firstName.toLowerCase() && 
      d.lastName.toLowerCase() === lastName.toLowerCase()
    );

    if (!foundDoctor) {
      this.errorMessage = 'Doctor not found';
      this.isLoading = false;
      return;
    }

    this.doctorService.deleteDoctor(foundDoctor.id).subscribe({
      next: () => {
        this.doctors = this.doctors.filter(d => d.id !== foundDoctor.id);
        this.successMessage = 'Doctor deleted successfully';
        this.deleteDoctorForm.reset();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error deleting doctor';
        this.isLoading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
