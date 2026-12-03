package com.ycyw.poc.services;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.ycyw.poc.dto.MyRequestLoginDto;
import com.ycyw.poc.dto.MyRequestUserInfoDto;
import com.ycyw.poc.dto.MyResponseDto;
import com.ycyw.poc.dto.ResponseCode;
import com.ycyw.poc.exception.CustomException;
import com.ycyw.poc.exception.ErrorCode;
import com.ycyw.poc.models.UserInfo;
import com.ycyw.poc.security.services.JwtService;
import com.ycyw.poc.security.services.UserDetailsImpl;

import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
public class AuthService {

    private final UserInfoService userInfoService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    /**
     * Constructor 
     * @param authenticationManager used to authenticate the user
     * @param userInfoService used to find user by mail or username
     * @param passwordEncoder used to encode password
     * @param jwtService used for token affairs
     */
    public AuthService( 
        AuthenticationManager authenticationManager, 
        UserInfoService userInfoService, 
        PasswordEncoder passwordEncoder,
        JwtService jwtService 
        ) {
        this.userInfoService = userInfoService;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public MyResponseDto login(MyRequestLoginDto loginDto){
        
        UsernamePasswordAuthenticationToken userToken = null;  //the authenticated user found

        log.info("récupérer le username & l'authentication...");
        try{
            //find the username with str
            Optional<UserInfo> user = null;
            Authentication authentication = null;
            user = userInfoService.findByUsername(loginDto.getStr());
            if (user.isPresent()){
                //username found in DB
                authentication = authenticationManager.authenticate( new UsernamePasswordAuthenticationToken(loginDto.getStr(), loginDto.getPwd()) );
            } else {
                user = userInfoService.findByEmail(loginDto.getStr());
                if (user.isPresent()){
                    //email found in DB
                    authentication = authenticationManager.authenticate( new UsernamePasswordAuthenticationToken(user.get().getUsername(), loginDto.getPwd()) );
                }
            }

            if (authentication == null) {
                log.error("login({}) custom exception : authentication str not found.  ", loginDto.getStr());
                throw new CustomException(ErrorCode.INVALID_CREDENTIALS);
            }
            
            final List<SimpleGrantedAuthority> grantedAuths = new ArrayList<>();                //empty role list
            
            final UserDetailsImpl principal = (UserDetailsImpl) authentication.getPrincipal();  //
            userToken = new UsernamePasswordAuthenticationToken( principal , loginDto.getPwd() , grantedAuths ); //UsernamePasswordAuthenticationToken
            SecurityContextHolder.getContext().setAuthentication(userToken);    //authenticate the user
            String jwt = jwtService.generateToken(authentication);              //generate the jwt

            //return the MyResponseDto
            Map<String, Object> infos = new HashMap<>();
            infos.put("id",principal.getId().toString());
            infos.put("email",principal.getEmail());
            infos.put("username",principal.getUsername());
            infos.put("token",jwt);

            return new MyResponseDto(ResponseCode.USER_CONNEXION_SUCCESS.getMessage(),ResponseCode.USER_CONNEXION_SUCCESS.getCode(),infos);
           
        } catch (AuthenticationException ae) {
            log.info(ae.toString());
            log.error("login({}) custom exception : authentication failed.  ", loginDto.getStr());
            throw new CustomException(ErrorCode.INVALID_CREDENTIALS);
        }
    }

    public MyResponseDto register(MyRequestUserInfoDto userInfoDto){

        try{
          UserInfo user = new UserInfo();

          if (userInfoDto.getId()==0) user.setId(null);
          user.setEmail(userInfoDto.getEmail());
          user.setUsername(userInfoDto.getUsername());
          user.setPwd(passwordEncoder.encode(userInfoDto.getPwd()));

          this.userInfoService.create(user);

          Map<String, Object> infos = new HashMap<>();
          infos.put("email", user.getEmail());
          infos.put("username", user.getUsername());
        
          MyResponseDto myResponse = new MyResponseDto(
                ResponseCode.USER_CREATION_SUCCESS.getMessage(), 
                ResponseCode.USER_CREATION_SUCCESS.getCode(),
                infos
            );
          
          return myResponse;
          
        } catch (Exception e){
          log.error("create user exception : " + e.getMessage());
          throw e;
        }

    }

}
