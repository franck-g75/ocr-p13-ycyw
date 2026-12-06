import {Injectable} from '@angular/core';
import * as SockJS from 'sockjs-client';
import * as Stomp from '@stomp/stompjs';
import {Subject} from "rxjs";
import {MyMessage} from "../models/my-message.interface";
//import {Greeting} from "../../greeting";

@Injectable({ 
    providedIn: 'root',
})
export class WebSocketService{

    stompClient: any;
    topic: string = "/topic" ;
    responseSubject = new Subject<MyMessage>();
    
    //webSocketEndPoint: string = "http:localhost:8080/ws"; 

    connect() {  
        console.log("Initialize socket connection...");
        //var url = "ws://localhost:61614/stomp";
        //var client = Stomp.Client(url);   
        let ws = SockJS.default('/chat');  
        console.log("protocol : '" + ws.protocol + "'");
        //ws.send("kikou"); 
        this.stompClient = Stomp.Stomp.over(ws);
        console.log("after over");
        const _this=this;
        _this.stompClient.connect({}, function(frame: any) {
            _this.stompClient.subscribe(_this.topic), function(messageOutput: any){

                console.log("Connected !");
                _this.onMessageReceived(JSON.parse(messageOutput.body));
                
            }
        }, this.errorCallBack);
    }

    disconnect(){
        if (this.stompClient !== null) {
            this.stompClient.disconnect();
        }
        console.log("Disconnected !");
    }

    errorCallBack(error: any){
        console.log("errorCallBack=>" + error);
        setTimeout(() => {this.connect();}, 2000);
    }

    send(message: MyMessage) {

        console.log(message.username + "  send : " + message.text);
        this.stompClient.send("/app/chat", {}, JSON.stringify(message));

    }


    onMessageReceived(message: any){
        console.log("Message received from server : " + message.body);
        //const obj = JSON.parse(message.body) as Greeting;
        this.responseSubject.next(message);
    }
}