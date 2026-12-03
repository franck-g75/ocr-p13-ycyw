package com.ycyw.poc.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ycyw.poc.dto.MyRequestLoginDto;
import com.ycyw.poc.dto.MyRequestUserInfoDto;
import com.ycyw.poc.dto.MyResponseDto;
import com.ycyw.poc.dto.ResponseCode;
import com.ycyw.poc.services.AuthService;

import jakarta.validation.Valid;
import lombok.extern.log4j.Log4j2;

/**
 * class AuthController
 * use this class to log in or / and to create an account
 * this class is under "permit all" access
 */
@RequestMapping("/api/auth")
@Log4j2
@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
public class AuthController {

    private final AuthService authService;

    /**
     * Constructor 
     * @param authService used to login and create accounts
     */
    public AuthController( 
        AuthService authService) {
        this.authService = authService;
    }

    /**
     * Login function 
     * @param loginDto contains the str and the pwd to identify the user
     * @return MyResponseDto with data fill in with id, login, email and token if OK and an HttpErrorResponse INVALID_CREDENTIALS if not ok
     */
    @PostMapping("/login")
    public ResponseEntity<MyResponseDto> loginUser(@Valid @RequestBody MyRequestLoginDto loginDto) {
        log.info("login user... " + loginDto.getStr());
        return ResponseEntity.ok().body(
            this.authService.login(loginDto)
        );
        
    }

    /**
     * Create user function : create a user if login and email doesn't exist in database.
     * @param userInfoDto contain id=0, login, username and password to create the user
     * @return a MyResponseBody 201 USER_CREATION_SUCCESS with email and username or a badRequest response INVALID_INPUT or INVALID_USERNAME or INVALID_EMAIL if exception found
     */
    @PostMapping("/register")
    public ResponseEntity<MyResponseDto> createUser(@Valid @RequestBody MyRequestUserInfoDto userInfoDto){
        log.info("creating user... " + userInfoDto.getUsername());
        
        return ResponseEntity.status(ResponseCode.USER_CREATION_SUCCESS.getHttpStatus()).body(
            this.authService.register(userInfoDto)
        );

    }

}
