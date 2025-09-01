import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[appInputDirective]',
  standalone: true
})
export class InputDirective {

  constructor(private el: ElementRef) {}

  @HostListener('keypress', ['$event'])
  onKeyPress(event: KeyboardEvent) {
   
    const key = event.key;
    
    
    if ((key >= 'a' && key <= 'z') || (key >= 'A' && key <= 'Z')) {
      return; 
    }
    
    
    if (key === ' ') {
      return; 
    }
    
    
    if (event.code === 'Backspace' || event.code === 'Delete' || 
        event.code === 'ArrowLeft' || event.code === 'ArrowUp' || 
        event.code === 'ArrowRight' || event.code === 'ArrowDown') {
      return;
    }
    
   
    event.preventDefault();
  }


}
