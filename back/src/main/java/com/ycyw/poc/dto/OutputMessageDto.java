package com.ycyw.poc.dto;

import java.time.LocalDateTime;

import com.ycyw.poc.models.Message.MessageType;

import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data 
@AllArgsConstructor 
@NoArgsConstructor 
public class OutputMessageDto {

    private String username;
 
    private String text;

    private LocalDateTime timeStamp;
    
    @Enumerated(EnumType.STRING)
    private MessageType type;

}
