package com.ycyw.poc.services;

import java.util.Optional;

import org.jspecify.annotations.NonNull;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.ycyw.poc.exception.CustomException;
import com.ycyw.poc.exception.ErrorCode;
import com.ycyw.poc.models.UserInfo;
import com.ycyw.poc.repository.UserInfoRepository;

import lombok.extern.log4j.Log4j2;

/**
 * User class 
 * UserInfoService
 */
@Log4j2
@Service
public class UserInfoService {
    

    private final UserInfoRepository userInfoRepository;

    /**
     * constructor
     * @param userInfoRepository access to database, table userinfo
     * @param passwordEncoder used to update a user
     */
    public UserInfoService(
            UserInfoRepository userInfoRepository, 
            PasswordEncoder passwordEncoder
        ){
        this.userInfoRepository = userInfoRepository;
         
    }

    /**
     * find a user by email (String)
     * @param email to search
     * @return an Optionnal UserInforamations
     */
    public Optional<UserInfo> findByEmail(String email)  {
        log.info("findByEmail({})...",email);
        return userInfoRepository.findByEmail(email);
    }
    
    /**
     * find a user by username (String)
     * @param username to search
     * @return an Optionnal User informations
     */
    public Optional<UserInfo> findByUsername(String username) {
        log.info("findByUsername({})...",username);
        return userInfoRepository.findByUsername(username);
    }

    /**
     * find a user by id (Long)
     * @param id to search
     * @return an Optionnal User Informations
     */
    public Optional<UserInfo> findById(@NonNull Long id){

        log.info("findById({})...",id);
        Optional<UserInfo> user = userInfoRepository.findById(id);
        if (user.isEmpty()){
            log.error("findById({}) ==> user not found",id);
        }
        return user;
        
    }

    /**
     * create user if email AND username not found in DB
     * @param user the user to create in DB
     * @return a UserInfo if ok
     * @throws CustomException if email or username found in DB
     */
    
    public UserInfo create(UserInfo user) throws CustomException {

        log.info("create({})...",user.getUsername());

        Optional<UserInfo> userByUsername = userInfoRepository.findByUsername(user.getUsername());
        Optional<UserInfo> userByMail = userInfoRepository.findByEmail(user.getEmail());
        
        if (userByMail.isPresent()) {             //existing User (same email)
            log.error("create({}) mail is found in db",user.getUsername());
            throw new CustomException(ErrorCode.INVALID_EMAIL);
        } else if (userByUsername.isPresent()) {  //existing user (same username)
            log.error( "create({}) username is found in db", user.getUsername());
            throw new CustomException(ErrorCode.INVALID_USERNAME);
        } else { //non existing user : save it
            log.info("saving user ...");
            userInfoRepository.save(user.getUsername(),user.getEmail(),user.getPwd());
            return user;
        }

    }

    


}
