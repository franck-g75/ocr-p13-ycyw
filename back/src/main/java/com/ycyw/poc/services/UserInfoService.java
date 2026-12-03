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

    /**
     * update user function
     * @param userToChange user found by the id
     * @param userDto data given in the request
     * @return the User modified
     * @throws CustomException if username or email or both are already in DataBase
     */
    /*
    public MyResponseDto update( MyRequestUserInfoDto userDto) throws CustomException {

        UserInfo userUpdated = null;

        try{
          
          Optional<UserInfo> userRequest = this.findById(userDto.getId());//user with new informations
          Optional<UserInfo> userToken = this.findByUsername(    //user to change
            SecurityContextHolder.getContext().getAuthentication().getName() 
          ); 

          if ( userToken.isPresent() && userRequest.isPresent() ){

            log.info("userToken.id=" + userToken.get().getId() + " userToken.userName=" + userToken.get().getUsername() + " userRequest.id=" + userRequest.get().getId() + " userRequest.username=" + userRequest.get().getUsername());

            Optional<UserInfo> userByUsername = userInfoRepository.findByUsername(userDto.getUsername()); //some user with the same username ?
            Optional<UserInfo> userByMail = userInfoRepository.findByEmail(userDto.getEmail()); //some user with the same email ?
            
            log.info("Entering update user : userByMail:" + userByMail.isPresent() + "   userByUsername:" + userByUsername.isPresent() + "   userDto:" + userDto.getId());

            //verification
            if ((userToken.get().getId()==userDto.getId()) && (userDto.getId()!=0)){
                //
                if ( userByMail.isPresent() && userByUsername.isPresent() && userDto.getId()!=userByMail.get().getId() && userDto.getId()!=userByUsername.get().getId() && userByMail.get().getId() == userByUsername.get().getId()) { 
                    log.error("Email et username trouvés dans le meme tuple de base.");
                    throw new CustomException(ErrorCode.INVALID_INPUT);
                } else if ( userByMail.isPresent() && userByUsername.isPresent() && userDto.getId()!=userByMail.get().getId() && userDto.getId()!=userByUsername.get().getId() && userByMail.get().getId() != userByUsername.get().getId()) { 
                    log.error("Email et username trouvés mais pas dans les meme tuples de base.");
                    throw new CustomException(ErrorCode.INVALID_INPUT);
                } else if (userByMail.isPresent() && userDto.getId()!=userByMail.get().getId()) {          //existing User (same email and not same id)
                    log.error("Email trouvé dans la base et id differents");
                    throw new CustomException(ErrorCode.INVALID_INPUT);
                } else if (userByUsername.isPresent() && userDto.getId()!=userByUsername.get().getId()) {  //existing user (same username and not same id)
                    log.error("Username trouvé dans la base et id différents.");
                    throw new CustomException(ErrorCode.INVALID_INPUT);
                } else {
                    log.info("Updating user...");
                    userToken.get().setEmail(userDto.getEmail());
                    userToken.get().setUsername(userDto.getUsername());
                    userToken.get().setPwd(passwordEncoder.encode(userDto.getPwd()));

                    userUpdated = userInfoRepository.save(userToken.get());

                    Map<String, Object> infos = new HashMap<>();
                    infos.put("email",userUpdated.getEmail());
                    infos.put("username",userUpdated.getUsername());
                    
                    MyResponseDto response = new MyResponseDto(
                        ResponseCode.USER_UPDATE_SUCCESS.getMessage(),
                        ResponseCode.USER_UPDATE_SUCCESS.getCode(),
                        infos
                    );

                    return response;

                }

            } else {
                log.error("Les identifiants sont differents.");
                throw new CustomException(ErrorCode.NOT_AUTHORIZED);
            }

          
          } else {
            log.error("userToken or userRequest or both are not found in db.");
            throw new CustomException(ErrorCode.DATA_NOT_FOUND);
          }

        } catch (Exception e){

          log.info("update user exception : " + e.toString());
          throw e;

        }

    }
*/


}
