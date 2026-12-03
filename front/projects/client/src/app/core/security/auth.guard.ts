import {Injectable} from "@angular/core";
import {CanActivate, Router} from "@angular/router"; 
import { SessionService } from "../services/session.service";
import { MatSnackBar } from "@angular/material/snack-bar";
import { GENERIC_LABELS } from "../../shared/labels";

@Injectable({providedIn: 'root'})
export class AuthGuard implements CanActivate {

  public labelsGeneric = GENERIC_LABELS;

  constructor( 
    private router: Router,
    private sessionService: SessionService,
    private matSnackBar: MatSnackBar
  ) {
  }

  public canActivate(): boolean {
    if (!this.sessionService.isAuthenticated()) {
      this.matSnackBar.open(this.labelsGeneric.msgCnxKo, 'Close', { duration: 3000 });
      this.router.navigate(['landing']);
      return false;
    }
    return true;
  }
}