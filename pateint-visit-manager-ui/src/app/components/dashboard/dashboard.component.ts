import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  username: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    // Get username from JWT token
    const token = this.authService.getToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.username = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || 'User';
      } catch (error) {
        this.username = 'User';
      }
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  navigateToPatients(): void {
    this.router.navigate(['/patients']);
  }

  navigateToDoctors(): void {
    this.router.navigate(['/doctors']);
  }

  navigateToVisits(): void {
    this.router.navigate(['/visits']);
  }

  navigateToActivity(): void {
    this.router.navigate(['/activity']);
  }
}
