import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { Toggle } from './toggle';

@Component({
  selector: 'app-test-host',
  imports: [Toggle],
  template: `<app-toggle
    [label]="label()"
    [(checked)]="checked"
    (toggled)="onToggled($event)"
  />`,
})
class TestHost {
  label = signal('Live');
  checked = signal(false);
  lastEmitted: boolean | undefined;
  onToggled(value: boolean) {
    this.lastEmitted = value;
  }
}

describe('Toggle', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let button: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('button');
  });

  it('renders as a switch with the correct label', () => {
    expect(button.getAttribute('role')).toBe('switch');
    expect(button.getAttribute('aria-label')).toBe('Live');
    expect(button.textContent).toContain('Live');
  });

  it('starts unchecked', () => {
    expect(button.getAttribute('aria-checked')).toBe('false');
    expect(button.classList.contains('toggle--checked')).toBe(false);
  });

  it('toggles on when clicked', () => {
    button.click();
    fixture.detectChanges();

    expect(button.getAttribute('aria-checked')).toBe('true');
    expect(button.classList.contains('toggle--checked')).toBe(true);
    expect(host.lastEmitted).toBe(true);
  });

  it('toggles back off on second click', () => {
    button.click();
    fixture.detectChanges();
    button.click();
    fixture.detectChanges();

    expect(button.getAttribute('aria-checked')).toBe('false');
    expect(host.lastEmitted).toBe(false);
  });

  it('respects initial checked state from parent', () => {
    host.checked.set(true);
    fixture.detectChanges();

    expect(button.getAttribute('aria-checked')).toBe('true');
    expect(button.classList.contains('toggle--checked')).toBe(true);
  });

  it('updates aria-label when label input changes', () => {
    host.label.set('Show live only');
    fixture.detectChanges();

    expect(button.getAttribute('aria-label')).toBe('Show live only');
    expect(button.textContent).toContain('Show live only');
  });
});
