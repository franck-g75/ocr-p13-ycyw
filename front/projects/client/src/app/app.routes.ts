import { Routes } from '@angular/router';
import { Messages } from './features/messages/messages';
import { LandingPage } from './features/landing-page/landing-page';
import { LoginForm } from './features/login-form/login-form';
import { MeForm } from './features/me-form/me-form';
import { AuthGuard } from './core/security/auth.guard';
import { MsgSync } from './features/msg-sync/msg-sync';
import { MsgAsync } from './features/msg-async/msg-async';
import { StartPage } from './features/start-page/start-page';
import { Register } from './features/register/register';

export const routes: Routes = [
    { path: '',  component: LandingPage },
    { path: 'landing',  component: LandingPage },
    { path: 'startpage',  component: StartPage },
    { path: 'login',  component: LoginForm },
    { path: 'register',  component: Register },
    { path: 'msgsync',  component: MsgSync },
    { path: 'msgasync',  component: MsgAsync },
    { path: 'me',  component: MeForm },
    { path: 'messages',  component: Messages }
];
