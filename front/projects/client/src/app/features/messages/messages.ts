import { formatDate, AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Message } from '@stomp/stompjs';
import { BehaviorSubject, Subscription } from 'rxjs';

import { RxStompService } from '../../core/services/rx-stomp.service';
import { MyMessage } from '../../core/models/my-message.interface';

@Component({
  imports: [FormsModule,ReactiveFormsModule,MatButtonModule, MatCardModule, MatInputModule, MatIconModule, AsyncPipe],
  selector: 'app-messages',
  styleUrl: './messages.css',
  templateUrl: './messages.html',
})
export class Messages {

  constructor(
    private rxStompService: RxStompService, 
    private formBuilder: FormBuilder,) { }

  public addForm!: FormGroup;

  private mymsg: MyMessage[] = [];//la bonne facon de faire
  private mymsgSubject = new BehaviorSubject<MyMessage[]>([]);
  public mymsg$ = this.mymsgSubject.asObservable();
  
  private topicSubscription!: Subscription;

  ngOnInit() {

    this.initForm();

    this.topicSubscription = this.rxStompService
      .watch('/topic/demo')
      .subscribe((message: Message) => {

        console.log(message.body);

        let msg = JSON.parse(message.body) as MyMessage;
        if (typeof msg === "object" && msg !== null && "username" in msg && "text" in msg && "timestamp" in msg && "type" in msg) {

          this.mymsg.push({
            username: msg.username, 
            text: msg.text,
            timestamp: msg.timestamp,
            type: msg.type
          });

        } else {

        }
        this.mymsgSubject.next(this.mymsg);
      });

  }
  
  private initForm(): void {
    this.addForm = this.formBuilder.group({
        msg: ['',
          [Validators.required, Validators.maxLength(50)]
        ]
      });
  }

  ngOnDestroy() {
    this.topicSubscription.unsubscribe();
    this.mymsgSubject.unsubscribe();
  }
  

  submit(){
    console.log("coucou");
    if (this.addForm.valid){
      
      let msg = {
        username: '',
        text: this.addForm.get('msg')!.value,
        timestamp: formatDate(new Date(),'yyyy-MM-dd HH:mm:ss', 'en-US'),
        type: 'CHAT'
      }
      
      this.rxStompService.publish({ destination: '/topic/demo', body: JSON.stringify(msg) });

    }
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
