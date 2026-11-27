import { Component, input } from '@angular/core';

@Component({
  selector: 'ui-icon',
  template: '<span class="icon" aria-hidden="true">{{ name() }}</span>',
})
export class IconComponent {
  readonly name = input.required<string>();
}
