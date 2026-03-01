import {
  Component,
  input,
  output,
  signal,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged, Subscription } from 'rxjs';

@Component({
  selector: 'app-search-input',
  templateUrl: './search-input.html',
  styleUrl: './search-input.scss',
})
export class SearchInput implements OnInit, OnDestroy {
  placeholder = input('Search...');
  label = input('Search');
  searchChanged = output<string>();

  protected readonly value = signal('');
  private readonly input$ = new Subject<string>();
  private subscription?: Subscription;

  ngOnInit() {
    this.subscription = this.input$
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((value) => this.searchChanged.emit(value));
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  onInput(event: Event) {
    const val = (event.target as HTMLInputElement).value;
    this.value.set(val);
    this.input$.next(val);
  }

  clear() {
    this.value.set('');
    this.input$.next('');
  }
}
