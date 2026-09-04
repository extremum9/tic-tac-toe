import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  template: ''
})
export default class MatchPage {
  private readonly router = inject(Router);

  constructor() {
    console.log(this.router.currentNavigation()?.extras.state?.['match']);
  }
}
