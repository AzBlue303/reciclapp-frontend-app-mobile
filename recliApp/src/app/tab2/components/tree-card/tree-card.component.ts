import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-tree-card',
  templateUrl: './tree-card.component.html',
  styleUrls: ['./tree-card.component.scss'],
  standalone:false
})
export class TreeCardComponent {
  @Input() tree: any;

  @Output() treeSelected = new EventEmitter<any>();

  onClick() {
    this.treeSelected.emit(this.tree); // Emite el evento
  }
}