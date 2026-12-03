package com.ycyw.poc.controllers;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

import com.ycyw.poc.dto.OutputMessageDto;
import com.ycyw.poc.models.Message;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j 
@Controller 
@RequiredArgsConstructor 
public class ChatController {

    @MessageMapping("/chat")
    @SendTo("/topic/demo") 
    public OutputMessageDto send(Message message) throws Exception {
        //String time = new SimpleDateFormat("HH:mm").format(new Date());
        log.info("text="+ message.getText() + " username=" + message.getUser().getUsername());
        return new OutputMessageDto(
            message.getUser().getUsername(), 
            message.getText(), 
            message.getTimeStamp(),
            message.getType()
        );
    }
}
