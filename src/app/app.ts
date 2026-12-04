import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BootstrapService } from './core/services/bootstrap.service';
import { LoaderComponent } from './shared/components/loader.component';
import { ToastComponent } from './shared/components/toast.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LoaderComponent, ToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly bootstrap = inject(BootstrapService);

  retry(): void {
    this.bootstrap.retry();
  }

  continueAnyway(): void {
    this.bootstrap.continueAnyway();
  }
}
