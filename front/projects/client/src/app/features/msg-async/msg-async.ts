import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  imports: [FormsModule,ReactiveFormsModule,MatButtonModule, MatCardModule, MatInputModule, MatIconModule],
  selector: 'app-msg-async',
  styleUrl: './msg-async.scss',
  templateUrl: './msg-async.html',
})
export class MsgAsync {


  constructor(
    private formBuilder: FormBuilder,
    private  matSnackBar: MatSnackBar) { }

  public addForm!: FormGroup;

  ngOnInit() {

    this.initForm();

  }
  
  private initForm(): void {
    this.addForm = this.formBuilder.group({
        msg: ['',
          [Validators.required, Validators.maxLength(50)]
        ]
      });
  }

  submit(){
    
    this.matSnackBar.open("Non traité dans ce POC...", 'Close', { duration: 10000 });
    
  } 

  public showClientTitleValidationError(){
    const msgControl = this.addForm.get('title');
    if (msgControl?.touched && !msgControl?.valid) {
      if (msgControl?.errors ? msgControl.errors['required'] : false){
        return "obligatoire";
      } else if (msgControl?.errors ? msgControl.errors['maxlength'] : false){
        return "trop long";
      } else {
        return "";
      }
    } else {
      return "";
    }
  }
  
}
