import { formatDate } from '@angular/common';
import { RxStompConfig } from '@stomp/rx-stomp';

export const myRxStompConfig: RxStompConfig = {
  // Which server?  
  //brokerURL: 'ws://localhost:8080/ws',

  // Headers (typical keys: login, passcode, host)
  
  //connectHeaders: {
  // login: 'guest',
  // passcode: 'guest',
  //},
  
  
  // Heartbeats (ms). Set 0 to disable.
  heartbeatIncoming: 20000,
  heartbeatOutgoing: 20000,

  // Reconnect delay (ms). Set 0 to disable.
  reconnectDelay: 1000,

  // Console diagnostics (avoid in production)
  debug: (msg: string): void => {
    console.log(formatDate(new Date(),'yyyy-MM-dd HH:mm:ss', 'en-US'), msg);
  },
};