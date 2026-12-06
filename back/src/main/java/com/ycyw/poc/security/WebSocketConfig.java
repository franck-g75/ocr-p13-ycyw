package com.ycyw.poc.security;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
///import org.springframework.security.config.annotation.web.socket.EnableWebSocketSecurity;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
//@EnableWebSocketSecurity 
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws").setAllowedOrigins("http://localhost:4201","http://192.168.1.35:4201"); // pas withSockJS()
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic");
        config.setApplicationDestinationPrefixes("/app");
    }

/*
    // Configure message security rules for inbound messages
    @Override
    protected void configureInbound(MessageSecurityMetadataSourceRegistry messages) {
        messages
        // Allow anyone to subscribe to /topic/public
        .simpSubscribeDestMatchers("/topic/demo").permitAll()//.authenticated()
        // Only ADMIN role can subscribe to /topic/admin
        //.simpSubscribeDestMatchers("/topic/admin").hasRole("ADMIN")
        // Authenticated users can send messages to /app/private
        //.simpDestMatchers("/app/private").authenticated()
        // Deny all other message types/destinations by default
        .anyMessage().denyAll();
    }

  @Override
  protected void configureInbound(MessageSecurityMetadataSourceRegistry message) {
    message
      .nullDestMatcher().permitAll()
      .simpDestMatchers("/app/**").hasAnyAuthority(authorities)
      .simpSubscribeDestMatchers("/topic/" + "**").permitAll()
      .anyMessage().denyAll();
   }

   @Override
   protected boolean sameOriginDisabled() {
     return true;
   }    

*/

}
