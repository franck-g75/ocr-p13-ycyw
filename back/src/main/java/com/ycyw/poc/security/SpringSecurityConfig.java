package com.ycyw.poc.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.web.BearerTokenAuthenticationEntryPoint;
import org.springframework.security.oauth2.server.resource.web.access.BearerTokenAccessDeniedHandler;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Configuration of spring security
 * SpringSecurityConfig
 */
@EnableWebSecurity
@Configuration
public class SpringSecurityConfig {
    
    /**
     * securityFilterChain : the node of security in the app
     * @param http HttpSecurity 
     * @return SecurityFilterChain 
     * @throws Exception 
     */
    @Bean
    @Order(1)
    public SecurityFilterChain h2SecurityFilterChain(HttpSecurity http) throws Exception {
        String[] approvalsPath = { "/h2-console/**" };
        return http 
            .securityMatcher(approvalsPath)
            .authorizeHttpRequests( (auth) -> auth.anyRequest().permitAll() )
            .csrf((csrf) -> csrf.ignoringRequestMatchers( "/h2-console/**" )) 	//site with no CSRF protection only on these endpoint
    	   	.headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()))                    //to emable h2 console 
            .build();
        }

    /**
     * securityFilterChain : the node of security in the app
     * @param http HttpSecurity 
     * @return SecurityFilterChain 
     * @throws Exception 
     */
    @Bean
    @Order(2)
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        String[] approvalsPath = { "/api/auth/login","/api/auth/register" };
        //System.out.println("entering the SecurityChainFilter");
        return http
            .securityMatcher(approvalsPath)
            .csrf((csrf) -> csrf.ignoringRequestMatchers( "/api/auth/login","/api/auth/register" )) 	//site with no CSRF protection only on these endpoint
            .oauth2ResourceServer((oauth2) -> oauth2.jwt(Customizer.withDefaults()))				            //token OAuth2 filter
            .authorizeHttpRequests((auth) -> auth

                //.requestMatchers(HttpMethod.GET,  "/api/post/user","/api/post/**", "/api/topic/user", "/api/topic", "/api/comment/**").authenticated()
                //.requestMatchers(HttpMethod.POST, "/api/users/subscribe/topic/**", "/api/users/unsubscribe/topic/**", "/api/post", "/api/comment/**").authenticated()
                //.requestMatchers(HttpMethod.PUT,  "/api/users").authenticated()

                .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/auth/register").permitAll() 
            )
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)) // the sessions are stateless sessions
            .exceptionHandling((exceptions) -> exceptions											      // popups //found on gitHub https://github.com/spring-projects/spring-security-samples
			    .authenticationEntryPoint(new BearerTokenAuthenticationEntryPoint())			          // popups protection
				.accessDeniedHandler(new BearerTokenAccessDeniedHandler())                                // handler for access denied
			)
            .build();
        }
}
