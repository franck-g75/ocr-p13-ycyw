import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconButton } from '@angular/material/button';
import { MatFormField } from '@angular/material/form-field';
import { MatCardContent } from '@angular/material/card';
import { MatCard } from '@angular/material/card';
import { MatLabel } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input'
import { MatIcon } from '@angular/material/icon';
import { GENERIC_LABELS, LOGIN_LABELS } from '../../shared/labels';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { MyLoggingService } from '../../core/services/logging.services';
import { LoginRequest } from '../../core/models/Login-request.interface';
import { SessionService } from '../../core/services/session.service';
import { ServerResponse } from '../../core/models/server-response.interface';
import { SessionInfo } from '../../core/models/session-info.interface';
import { BackEndValidationErrors } from '../../core/models/back-end-validation-errors.interface';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { take } from 'rxjs/internal/operators/take';


@Component({
  selector: 'app-login-form',
  imports: [FormsModule, ReactiveFormsModule,  MatIcon, MatIconButton, MatFormField, MatLabel, MatCardContent,  MatCard, MatInputModule],
  templateUrl: './login-form.html',
  styleUrl: './login-form.scss',
})

export class LoginForm implements OnInit{

  labels = LOGIN_LABELS;
  labels_generic = GENERIC_LABELS;

  private serverErrorMessage!: String;
  private serverEmailErrorMessage!: string;
  private serverPwdErrorMessage!: string;
  private serverUsernameErrorMessage!: string;

  
  public hide = true; //hidden password by default
  public myLoginForm!: FormGroup;
  public onError = false;
  private logPrefix: String = "login-Form ";

  private initForm(): void {
    this.myLoginForm = this.formBuilder.group({
        str: ['',
          [Validators.required]
        ],
        pwd: ['',
          [Validators.required]
        ]
      });
  }

  public ngOnInit(): void {
    this.myLog.debug(this.logPrefix + " ngOnInit");
    this.initForm();
  }

  constructor(
    private myLog: MyLoggingService,
    private sessionService: SessionService,
    private router: Router,
    private matSnackBar: MatSnackBar,
    private formBuilder: FormBuilder,
    private authService: AuthService
  ){ 
    
   }

  public back() {
    window.history.back();
  }

  public submit(): void { 
    this.myLog.info(this.logPrefix + "appel du service");

    const lr: LoginRequest = { str: this.myLoginForm.get("str")?.value, pwd: this.myLoginForm.get("pwd")?.value }

    this.authService.login(lr).pipe(take(1)).subscribe({
      next: (response: ServerResponse) => {
        //serverResponse.message
        //serverResponse.code
        //serverResponse.data (can be null)
        const backEndResponseData = response.data as SessionInfo;
        this.myLog.info(this.logPrefix + " User trouvé : " + backEndResponseData.id + " " + backEndResponseData.email + " " + backEndResponseData.username + " " + backEndResponseData.token );
        this.sessionService.logIn(backEndResponseData);
        this.onError = false;
        this.router.navigate(['startpage']);
      },
      error : (error: HttpErrorResponse) => {
        
        this.serverError(error);
        this.myLog.info(this.logPrefix + "error ici : " + JSON.stringify(error).toString());
        this.onError = true;
        
      }
    })

  }
  /*
  public showServerErrorMessage(){
    this.myLog.info(this.logPrefix + "showServerErrorMessage()..");
    return this.serverErrorMessage!==null ? this.serverErrorMessage : 'rien';
  }

  public serverError(error : HttpErrorResponse): void {
      
      
      
      
      

      this.serverErrorMessage = "";
      
      if (error.error!==null){
      
        const backEndResponseData = error.error.data as BackEndValidationErrors;

        if (backEndResponseData!==null && backEndResponseData!==undefined){
          
            this.myLog.error(`Backend returned 1 ${error.error.message}`);
            this.serverErrorMessage = error.error.message;
          
          } else {//error.error.data==null

            this.myLog.error(`Backend returned 2 ${error.status}  ${error.message} `);
            this.serverErrorMessage =  error.message;
            //this.showServerErrorMessage(); //computed signal

          }
      } else {//error.error==null

        this.myLog.error(`Backend returned 3 ${error.status}  ${error.message} `);
        this.serverErrorMessage =  error.status + "  " + ((error.status==500) ? this.labels_generic.TryAgainLater : "") ;
        
      }
    }

*/


  /*
  public showClientEmailValidationError(): string {
    const emailControl = this.myLoginForm.get('email');
    if ( !emailControl?.valid) {
      if (emailControl?.errors?emailControl.errors['required']:false){
        return this.labels_sign.MandatoryEmail;
      } else if (emailControl?.errors ? emailControl.errors['minlength'] : false){
        return this.labels_sign.EmailMinLength;
      } else if (emailControl?.errors ? emailControl.errors['maxlength'] : false){
        return this.labels_sign.EmailMaxLength;
      } else if (emailControl?.errors ? emailControl.errors['email'] : false){
        return this.labels_sign.EmailValidator;
      } else {
        return "";
      }
    } else {
      return "";
    }
  }
  */
 /*
  public showClientUsernameValidationError(){
    const usernameControl = this.myLoginForm.get('username');
    if ( !usernameControl?.valid ) {
      if (usernameControl?.errors?usernameControl.errors['required']:false){
        return this.labels.MandatoryUsername;
      } else {
        return "";
      }
    } else {
      return "";
    }
  }
    */
/*
  public showClientPwdValidationError(){
    const pwdControl = this.mySignUpForm.get('pwd');
    if (!pwdControl?.valid) {
      if (pwdControl?.errors?pwdControl.errors['required']:false){
        return this.labels_sign.MandatoryPwd;
      } else if (pwdControl?.errors ? pwdControl.errors['minlength'] : false){
        return this.labels_sign.PwdMinLength;
      } else if (pwdControl?.errors ? pwdControl.errors['maxlength'] : false){
        return this.labels_sign.PwdMaxLength;
      } else if (this.pwdValidator()!==null){
        return this.labels_sign.PwdValidator;
      } else {
        return "";
      }
    } else {
      return "";
    }
  }
*/

  public showServerEmailValidationError(): string {
    return this.serverEmailErrorMessage!==undefined ? this.serverEmailErrorMessage : '';
  }
  public showServerPwdValidationError(): string {
    return this.serverPwdErrorMessage!==undefined ? this.serverPwdErrorMessage : '';
  }
  public showServerUsernameValidationError(): string {
    return this.serverUsernameErrorMessage!==undefined ? this.serverUsernameErrorMessage : '';
  }

  public showServerErrorMessage(){
    return this.serverErrorMessage!==null ? this.serverErrorMessage : '';
  }

  public serverError(error : HttpErrorResponse): void {
    
    this.serverEmailErrorMessage = "";
    this.serverPwdErrorMessage = "";
    this.serverUsernameErrorMessage = "";
    this.serverErrorMessage = "";
    if (error.error!==null && error.error!==undefined){
        const backEndResponseData = error.error.data as BackEndValidationErrors;
        if (backEndResponseData!==null && backEndResponseData!==undefined){
          
              this.myLog.error(`Backend returned code ${error.error.code}, message:`, error.error.message);
              if (backEndResponseData.email!==undefined) {
                this.myLog.error(`Backend returned ${backEndResponseData.email}`);
                this.serverEmailErrorMessage = backEndResponseData.email;        
              }
              if (backEndResponseData.pwd!==undefined) {
                this.myLog.error(`Backend returned ${backEndResponseData.pwd}`);
                this.serverPwdErrorMessage = backEndResponseData.pwd;        
              }
              if (backEndResponseData.username!==undefined) {
                this.myLog.error(`Backend returned ${backEndResponseData.username}`);
                this.serverUsernameErrorMessage = backEndResponseData.username;
              }
            
        } else { //error.error.data is null

          this.myLog.error(`Backend returned ${error.status}  ${error.message} ${error.error.code}  ${error.error.message}`);
          this.serverErrorMessage =  error.error.message;// status + " " + error.statusText + "  " + error.error.code;// + "  " + error.error.message ;

        }
    } else { //error.error is null

      this.myLog.error(`Backend returned ${error.status}  ${error.message} `);
      this.serverErrorMessage =  error.status + "  " + ((error.status===500) ? this.labels_generic.TryAgainLater : "") ;
     
    }

  }

  private exitPage(message: string): void {
    this.matSnackBar.open(message, 'Close', { duration: 3000 });
    this.router.navigate(['/landing']);
  }
}

//
//useless : https://stackoverflow.com/questions/3715920/is-it-worth-hashing-passwords-on-the-client-side
/*
function hashPassword( password: string ): string {
  return bcrypt.hashSync(password, 10);
}
*/
