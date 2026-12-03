import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { SessionInfo } from '../models/session-info.interface';
import { UserInfo } from '../models/user-info.interface';

@Injectable({  providedIn: 'root'  })
export class SessionService {

  //if localStorage has something : currentSession contain the user object         
  currentSession = signal<String | null>(localStorage.getItem('theSession'));

  public isLogged = false;
  public user: UserInfo | undefined;
  public sessionInformation: SessionInfo | undefined;

  private isLoggedSubject = new BehaviorSubject<boolean>(this.isLogged);

  public $isLogged(): Observable<boolean> {
    return this.isLoggedSubject.asObservable();
  }
  
  public logIn(user: SessionInfo): void {
    
    let theSession: string = JSON.stringify(user);
    localStorage.setItem('theSession',theSession);//store the user in localStorage
    this.currentSession.set( theSession ); //store for the application

    localStorage.setItem('token', user.token);// store the token in browser

    this.sessionInformation = user;
    this.isLogged = true;
    this.next();
  }

  public logOut(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('theSession');
    this.sessionInformation = undefined;
    this.isLogged = false;
    this.next();
  }

  private next(): void {
    this.isLoggedSubject.next(this.isLogged);
  }

  public getToken(): string|null {
    return localStorage.getItem('token');
  }

  public isAuthenticated(): boolean {

    const token = this.getToken();

    if (!token) {
        return false;
    }

    return true; //token will be verified by the Back End 
  }

  
}
