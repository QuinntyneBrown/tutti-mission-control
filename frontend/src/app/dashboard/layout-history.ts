export class LayoutHistory<T> {
  private readonly limit = 50;
  private stack: T[] = [];
  private index = -1;

  reset(initial: T) {
    this.stack = [structuredClone(initial)];
    this.index = 0;
  }

  push(next: T) {
    if (this.index < this.stack.length - 1) {
      this.stack = this.stack.slice(0, this.index + 1);
    }
    this.stack.push(structuredClone(next));
    if (this.stack.length > this.limit) {
      this.stack.shift();
    } else {
      this.index++;
    }
  }

  canUndo(): boolean {
    return this.index > 0;
  }

  canRedo(): boolean {
    return this.index >= 0 && this.index < this.stack.length - 1;
  }

  undo(): T | null {
    if (!this.canUndo()) return null;
    this.index--;
    return structuredClone(this.stack[this.index]);
  }

  redo(): T | null {
    if (!this.canRedo()) return null;
    this.index++;
    return structuredClone(this.stack[this.index]);
  }

  current(): T | null {
    if (this.index < 0 || this.index >= this.stack.length) return null;
    return structuredClone(this.stack[this.index]);
  }
}
