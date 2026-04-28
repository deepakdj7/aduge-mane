import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { OnboardingService } from '../../services/recipe-storage.service';

@Component({
  selector: 'am-welcome',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './welcome.component.html',
  styleUrl: './welcome.component.scss',
})
export class WelcomeComponent {
  private readonly onboarding = inject(OnboardingService);

  start(): void {
    this.onboarding.complete();
  }
}
