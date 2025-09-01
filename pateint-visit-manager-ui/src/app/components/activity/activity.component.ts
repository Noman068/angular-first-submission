import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ActivityService } from '../../services/activity.service';
import { ActivityLog } from '../../models/activity.model';

@Component({
  selector: 'app-activity',
  standalone: true,
  templateUrl: './activity.component.html',
  styleUrls: ['./activity.component.scss']
})
export class ActivityComponent implements OnInit {
  activities: ActivityLog[] = [];
  allActivities: ActivityLog[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  showingAll: boolean = false;
  hasPermission: boolean = false;

  constructor(
    private activityService: ActivityService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.checkPermissions();
  }

  checkPermissions(): void {
    // Check if user has Activity.Read permission
    this.activityService.checkPermission('Activity.Read').subscribe({
      next: (hasPermission) => {
        this.hasPermission = hasPermission;
        if (hasPermission) {
          this.loadRecentActivity();
        }
      },
      error: (error) => {
        console.error('Error checking permissions:', error);
        this.errorMessage = 'Error checking permissions';
      }
    });
  }

  loadRecentActivity(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.showingAll = false;

    this.activityService.getRecentActivity().subscribe({
      next: (data) => {
        this.activities = data;
        this.allActivities = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading activity logs';
        this.isLoading = false;
      }
    });
  }

  showAllLogs(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.activityService.getAllActivity().subscribe({
      next: (data) => {
        this.activities = data;
        this.allActivities = data;
        this.showingAll = true;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading all activity logs';
        this.isLoading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  formatDateTime(timestamp: string): string {
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) {
        return timestamp;
      }
      
      // Format: YYYY-MM-DD HH:MM:SS
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    } catch (error) {
      return timestamp;
    }
  }

  getActivityIcon(action: string): string {
    switch (action.toLowerCase()) {
      case 'create':
      case 'add':
        return '+';
      case 'update':
      case 'edit':
        return 'E';
      case 'delete':
      case 'remove':
        return 'D';
      case 'login':
        return 'L';
      case 'logout':
        return 'O';
      case 'search':
        return 'S';
      default:
        return 'A';
    }
  }

  getActivityColor(action: string): string {
    switch (action.toLowerCase()) {
      case 'create':
      case 'add':
        return 'success';
      case 'update':
      case 'edit':
        return 'warning';
      case 'delete':
      case 'remove':
        return 'danger';
      case 'login':
        return 'info';
      case 'logout':
        return 'secondary';
      default:
        return 'primary';
    }
  }
}
