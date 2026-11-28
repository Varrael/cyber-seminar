import { afterNextRender, Component, computed, ElementRef, inject, Injector, input, output, signal } from '@angular/core';
import { IconComponent } from './icon';

interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'ui-select',
  imports: [IconComponent],
  host: { class: 'store-select' },
  template: `
    <button type="button" role="combobox" class="select-trigger"
      [attr.aria-label]="label() + ': ' + selected().label"
      aria-haspopup="listbox" [attr.aria-expanded]="open()"
      [attr.aria-controls]="open() ? listId() : null"
      [attr.aria-activedescendant]="open() ? optionId(activeIndex()) : null"
      (click)="toggle()" (keydown)="handleKey($event)" (blur)="open.set(false)">
      <span>{{ selected().label }}</span><ui-icon name="chevron_right" />
    </button>
    @if (open()) {
      <div class="select-list" role="listbox" [id]="listId()" [attr.aria-label]="label()">
        @for (option of options(); track option.value; let index = $index) {
          <div class="select-option" role="option" [id]="optionId(index)"
            [attr.aria-selected]="index === selectedIndex()" [class.active]="index === activeIndex()"
            (pointerdown)="$event.preventDefault()" (click)="choose(index)">{{ option.label }}</div>
        }
      </div>
    }
  `,
})
export class SelectComponent {
  readonly label = input.required<string>();
  readonly listId = input.required<string>();
  readonly value = input.required<string>();
  readonly options = input.required<readonly SelectOption[]>();
  readonly valueChange = output<string>();
  readonly open = signal(false);
  readonly activeIndex = signal(0);
  readonly selectedIndex = computed(() => Math.max(0, this.options().findIndex(option => option.value === this.value())));
  readonly selected = computed(() => this.options()[this.selectedIndex()]);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  optionId(index: number) {
    return `${this.listId()}-${index}`;
  }

  toggle() {
    if (this.open()) {
      this.open.set(false);
      return;
    }
    this.open.set(true);
    this.highlight(this.selectedIndex());
  }

  choose(index: number) {
    this.open.set(false);
    const option = this.options()[index];
    if (option && option.value !== this.value()) this.valueChange.emit(option.value);
  }

  handleKey(event: KeyboardEvent) {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        if (!this.open()) {
          this.toggle();
          return;
        }
        const offset = event.key === 'ArrowDown' ? 1 : -1;
        this.highlight(Math.max(0, Math.min(this.options().length - 1, this.activeIndex() + offset)));
        return;
      }
      case 'Home':
      case 'End':
        if (!this.open()) return;
        event.preventDefault();
        this.highlight(event.key === 'Home' ? 0 : this.options().length - 1);
        return;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (this.open()) this.choose(this.activeIndex());
        else this.toggle();
        return;
      case 'Escape':
        if (!this.open()) return;
        event.preventDefault();
        this.open.set(false);
    }
  }

  private highlight(index: number) {
    this.activeIndex.set(index);
    afterNextRender(() => {
      this.host.nativeElement.querySelector('.select-option.active')?.scrollIntoView({ block: 'nearest' });
    }, { injector: this.injector });
  }
}
