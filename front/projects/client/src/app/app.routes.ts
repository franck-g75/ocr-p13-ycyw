import { Routes } from '@angular/router';
import { Messages } from './features/messages/messages';
import { LandingPage } from './features/landing-page/landing-page';
import { LoginForm } from './features/login-form/login-form';
import { AuthGuard } from './core/security/auth.guard';
import { MsgSync } from './features/msg-sync/msg-sync';
import { MsgAsync } from './features/msg-async/msg-async';
import { StartPage } from './features/start-page/start-page';


export const routes: Routes = [
    { path: '',  component: LandingPage },
    { path: 'landing',  component: LandingPage },
    { path: 'login',  component: LoginForm },
    { path: 'startpage',  component: StartPage, canActivate: [AuthGuard] },
    { path: 'msgsync',  component: MsgSync, canActivate: [AuthGuard] },
    { path: 'msgasync',  component: MsgAsync, canActivate: [AuthGuard] },
    { path: 'messages',  component: Messages, canActivate: [AuthGuard] }
];
