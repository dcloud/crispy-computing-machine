import { Component, input, output, model } from '@angular/core';

@Component({
  selector: 'app-toggle',
  templateUrl: './toggle.html',
  styleUrl: './toggle.scss',
})
export class Toggle {
  label = input.required<string>();
  checked = model(false);
  toggled = output<boolean>();

  toggle() {
    this.checked.update((v) => !v);
    this.toggled.emit(this.checked());
  }
}
