import { AsyncPipe, formatDate } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Client } from '@stomp/stompjs';
import { BehaviorSubject } from 'rxjs';

import { MatSnackBar } from '@angular/material/snack-bar';
import { SessionInfo } from '../../core/models/session-info.interface';
import { MyLoggingService } from '../../core/services/logging.services';
import { MyMessage } from '../../my-message';

@Component({
  imports: [FormsModule,ReactiveFormsModule,MatButtonModule, MatCardModule, MatInputModule, MatIconModule, AsyncPipe],
  selector: 'app-msg-sync',
  styleUrl: './msg-sync.scss',
  templateUrl: './msg-sync.html',
})

export class MsgSync {

  constructor(
    //private rxStompService: RxStompService, 
    private formBuilder: FormBuilder,
    private matSnackBar: MatSnackBar,
    private myLog: MyLoggingService
  ) { 
    this.client = new Client({brokerURL:'ws://localhost:8080/ws', reconnectDelay:5000});
  }

  private client: Client | null = null;
  
  public onError: boolean = false;
  private logPrefix: String = "msg-sync ";
  public addForm!: FormGroup;

  private mymsg: MyMessage[] = [];
  private mymsgSubject = new BehaviorSubject<MyMessage[]>([]);
  public mymsg$ = this.mymsgSubject.asObservable();
  
  
  //page initialisation
  ngOnInit() {

    this.myLog.info(this.logPrefix + "ngOnInit() ");
    this.initForm();

  }
  
  private initForm(): void {
    this.myLog.info(this.logPrefix + "initForm() ");
    this.addForm = this.formBuilder.group({
        msg: ['',
          [Validators.required, Validators.maxLength(30)]
        ]
      });
  }

  
  public connect(): void {
    if (!this.client?.active) {
      this.client?.activate();
    }
  }

  public disconnect(): void {
    if (this.client?.active) {
      this.client.deactivate();
    }
  }



  ngOnDestroy() {

    this.myLog.info(this.logPrefix + "ngOnDestroy()");

    this.closeObs();

  }
  
  closeObs(){
    this.myLog.info(this.logPrefix + "closeObs()");
    if (this.mymsgSubject) {
      this.mymsgSubject.next(this.mymsg);
      this.mymsgSubject.complete();
    }
    //if (this.topicSubscription) this.topicSubscription.unsubscribe();
    //if (this.topicSubscription) this.topicSubscription.unsubscribe();
    //this.topicSubscription?.remove(this.topicSubscription);
    //this.topicSubscription = null;
  }

  envoyer(){

    this.myLog.info(this.logPrefix + "Envoyer()");

    if (this.addForm.valid){
      this.sendMsg(this.addForm.get('msg')!.value,'CHAT');
    } else {
      this.matSnackBar.open("Une erreur est survenue...", 'Close', { duration: 10000 });
    }
  }

  public subscribe(){
    this.myLog.info(this.logPrefix + "subscribe()");

    if (this.client) { //not null

      const callback = (message: { body: string; }) => {
        console.log("Received message:", message.body);
        this.myLog.info(this.logPrefix + "RECEPTION DE " + message.body);

        let msg = JSON.parse(message.body) as MyMessage;

        if (typeof msg === "object" && msg !== null && "username" in msg && "text" in msg && "timestamp" in msg && "type" in msg) {
          this.mymsg.push({ username: msg.username, text: msg.text, timestamp: msg.timestamp, type: msg.type });
        } else {
          this.myLog.info(this.logPrefix + "Error converting entry to MyMessage");
        }

        this.mymsgSubject.next(this.mymsg);
      };

      // Auto-generated subscription ID
      this.client.subscribe("/topic/demo", callback);
      this.sendMsg('','JOIN');

    } else {
      this.myLog.info(this.logPrefix + "Error client null");
    }

  }

  public unsubscribe(){
    this.myLog.info(this.logPrefix + "disconnect()");
    this.sendMsg('','LEAVE');
    setTimeout(() => {
      this.closeObs();
    }, 2000);
  }

  public showClientMessageValidationError(){
    const msgControl = this.addForm.get('msg');
    if (msgControl?.touched && !msgControl?.valid) {
      if (msgControl?.errors ? msgControl.errors['required'] : false){
        return "le message est obligatoire";
      } else if (msgControl?.errors ? msgControl.errors['maxlength'] : false){
        return "message trop long";
      } else {
        return "";
      }
    } else {
      return "";
    }
  }
  
  //send a message to serveur
  private sendMsg(msg:string,typeMsg:string){
    let user: string | null = localStorage.getItem('theSession');
    let sessionInfo: SessionInfo = JSON.parse(user!);
    this.myLog.info(this.logPrefix + "EMISSION DE sendMsg(" + msg + "," + typeMsg + ") et username:" + sessionInfo?.username);
    let mymsg = {
        username: sessionInfo?.username,
        text: msg,
        timestamp: formatDate(new Date(),'yyyy-MM-dd HH:mm:ss', 'en-US'),
        type: typeMsg
      }
    this.client?.publish({ destination: '/topic/demo', body: JSON.stringify(mymsg) });
  }

}
