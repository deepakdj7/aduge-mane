import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { StorageSetupComponent } from './components/storage-setup/storage-setup.component';
import { RecipeStorageService } from './services/recipe-storage.service';
import { ToastService } from './services/toast.service';

@Component({
  selector: 'am-root',
  imports: [RouterOutlet, CommonModule, StorageSetupComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  readonly storage = inject(RecipeStorageService);
  readonly toast = inject(ToastService);

  ngOnInit(): void {
    void this.storage.bootstrap();
  }
}
