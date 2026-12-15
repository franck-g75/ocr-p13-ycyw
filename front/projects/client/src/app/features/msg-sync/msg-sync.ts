import { AsyncPipe, formatDate } from '@angular/common';
import { Component, ElementRef, viewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Client } from '@stomp/stompjs';
import { BehaviorSubject } from 'rxjs';

import { environment } from '../../../environments/environment';
import { MyMessage } from '../../core/models/my-message.interface';
import { SessionInfo } from '../../core/models/session-info.interface';
import { MyLoggingService } from '../../core/services/logging.services';
import { SessionService } from '../../core/services/session.service';


@Component({
  imports: [FormsModule,ReactiveFormsModule,MatButtonModule, MatCardModule, MatInputModule, MatIconModule, AsyncPipe],
  selector: 'app-msg-sync',
  styleUrl: './msg-sync.scss',
  templateUrl: './msg-sync.html',
})

export class MsgSync {
  
  private client: Client;
  private logPrefix: String = "msg-sync ";
  
  //private user: string | null = localStorage.getItem('theSession');
  //private sessionInfo: SessionInfo = JSON.parse(this.user!);

  private mymsg: MyMessage[] = [];
  private mymsgSubject = new BehaviorSubject<MyMessage[]>([]);

  public onEmptyMessageError: boolean = false;
  public onUnconnectedClientError: boolean = false;
  
  public addForm!: FormGroup;

  public monInput = viewChild<ElementRef<HTMLInputElement>>('monInput');

  public mymsg$ = this.mymsgSubject.asObservable();
  
  public btnConnectEnabled: boolean = true;
  public btnDisconnectEnabled: boolean = false;
  public btnSendEnabled: boolean = false;

  //public theUsername = this.sessionInfo.username;

  public myUserName: string|null = '';

  constructor(
    private formBuilder: FormBuilder,
    private myLog: MyLoggingService,
    private mySessionService: SessionService
  ) { 
    const tok = mySessionService.getToken()?mySessionService.getToken()!:'';
    this.myUserName = mySessionService.decodeUsername(tok);
    this.client = new Client({brokerURL:environment.socket_url, reconnectDelay:5000});
  }

  ngOnInit() {

    this.myLog.info(this.logPrefix + "ngOnInit() ");
    this.initForm();

  }
  
  private initForm(): void {
    this.myLog.info(this.logPrefix + "initForm() ");
    this.btnConnectEnabled=true;
    this.btnDisconnectEnabled=false;
    this.btnSendEnabled=false;
    this.addForm = this.formBuilder.group({
        msg: ['',
          [Validators.maxLength(30)]
        ]
      });
    
  }


  public showListMessage(){
    if (this.mymsg.length>0){
      return ", Vous avez reçu des messages !!";
    } else {
      return ", pas encore de message reçus."
    }
  }
  public showEmptyClientMessageValidationError(){
    return "Erreur : message vide ...";
  }
  
  public showUnconnectedClientErrorMessage(){
    return "Erreur : vous n'êtes pas connecté";
  }

  public connectsubscribe(): void {
    this.myLog.info(this.logPrefix + "connectsubscribe() ...");
    
    if (!this.client.active) {//if client not active to avoid multiple connection loops 
      this.client.activate();
    
      this.onUnconnectedClientError = false;

      this.client.onConnect = (frame) => {
        this.myLog.info(this.logPrefix + "Connected to broker, session ID: ", frame.headers['session']);
        this.subscribe();
      };
    }
    this.onEmptyMessageError = false
    this.btnConnectEnabled=false;
    this.btnDisconnectEnabled=true;  
    this.addForm.get('msg')!.reset();
    this.monInput()?.nativeElement.focus();
  }

  public unsubscribedisconnect(): void {
    this.myLog.info(this.logPrefix + "unsubscribedisconnect() ...");

    this.sendMsg('','LEAVE');

    //in the callback of subscribe there is some code to deactivate the client

  }


  ngOnDestroy() {

    this.myLog.info(this.logPrefix + "ngOnDestroy()");

    if (this.mymsgSubject) {
      this.mymsgSubject.next(this.mymsg);
      this.mymsgSubject.complete();
    }

  }
  
  envoyer(){

    this.myLog.info(this.logPrefix + "Envoyer()");

    if ( this.client.active){

      this.onUnconnectedClientError = false;

      if (this.addForm.get('msg')!.value == null){
        this.myLog.info(this.logPrefix + "vide...");
        this.onEmptyMessageError = true;
      } else {
        this.sendMsg(this.addForm.get('msg')!.value,'CHAT');
        this.onEmptyMessageError = false;
      }
      
    } else {
      this.onUnconnectedClientError = true;
    }
    
    this.addForm.get('msg')!.reset();
    
  }

  public subscribe(){
    this.myLog.info(this.logPrefix + "subscribe()");

    const callback = (message: { body: string; }) => {
      console.log("Received message:", message.body);
      this.myLog.info(this.logPrefix + "RECEPTION DE " + message.body);

      let msg = JSON.parse(message.body) as MyMessage;

      if (typeof msg === "object" && msg !== null && "username" in msg && "text" in msg && "timestamp" in msg && "type" in msg) {

        this.mymsg.push({ username: msg.username, text: msg.text, timestamp: msg.timestamp, type: msg.type });
        
      } else {
        this.myLog.info(this.logPrefix + "Error converting entry to MyMessage");
      }

      //this.logMyMsg();

      this.mymsgSubject.next(this.mymsg);
      
      if (msg.type=="LEAVE" && msg.username==this.myUserName){

        this.myLog.info(this.logPrefix + "RECEIVING LEAVE MESSAGE");
        
        if (this.client.active) {
          this.client.deactivate();
        }
        this.btnConnectEnabled=true;
        this.btnDisconnectEnabled=false;
      }
    };

    this.client.subscribe(environment.socket_path, callback);
    this.sendMsg('','JOIN');

  }

  logMyMsg(): void{
    this.mymsg.forEach((item) => {
      this.myLog.info(this.logPrefix + " LOG " + item.timestamp + ", " + item.username + ", " + item.text + ", " + item.type);
    });
  }

  private sendMsg(msg:string,typeMsg:string){
    
    this.myLog.info(this.logPrefix + "EMISSION DE sendMsg(" + msg + "," + typeMsg + ") et username:" + this.myUserName);

    let mymsg = {
        username: this.myUserName,
        text: msg,
        timestamp: formatDate(new Date(),'yyyy-MM-dd HH:mm:ss', 'en-US'),
        type: typeMsg
      }

    this.client.publish({ destination: environment.socket_path, body: JSON.stringify(mymsg) });
    
  }

}
