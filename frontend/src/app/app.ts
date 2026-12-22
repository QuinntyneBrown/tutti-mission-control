import { Workspace } from './workspace/workspace';
import { Component, inject, signal, viewChild } from '@angular/core';
import { TuttiButton } from '../../projects/components/button';
import { TuttiTopBar } from '../../projects/components/top-bar';
import { Session } from './session';

@Component({
  imports: [Workspace,TuttiButton,TuttiTopBar],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
  host: {'(window:focus)':'refresh()'}
})
export class App {
  workspace=viewChild(Workspace);
  auth=inject(Session);
  theme=signal('dark');
  constructor(){void this.auth.check();}
  refresh(){if(this.auth.state()==='owner') void this.auth.check();}
  toggle(){this.theme.update(value=>value==='dark'?'light':'dark');}
}
