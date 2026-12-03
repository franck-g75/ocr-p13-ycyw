package com.ycyw.poc.repository;

import java.util.Optional;

import org.jspecify.annotations.NonNull;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import org.springframework.transaction.annotation.Transactional;

import com.ycyw.poc.models.UserInfo;

/**
 * interface UserInfoRepository used to read create delete data in the data base
 */
@Transactional()
public interface UserInfoRepository extends JpaRepository<UserInfo, Long >{

    /**
     * find a user by email
     * @param email the email to search
     * @return a Optional user informations
     */
    @NonNull Optional<UserInfo> findByEmail(String email);

    /**
     * find a user by username
     * @param username the username to search
     * @return a Optional user informations
     */
    @NonNull Optional<UserInfo> findByUsername(String username);

    /**
     * find a user by id
     * @param id the id to search
     * @return a Optional user informations
     */
    @NonNull Optional<UserInfo> findById(@NonNull Long id);
    
    /**
     * save a user informations in DB
     */
    @Modifying
    @Transactional
    @Query(value="INSERT INTO user_info (username,email,pwd) VALUES (?1,?2,?3)", nativeQuery=true)
    void save(@NonNull String username, @NonNull String email, @NonNull String pwd);

    /**    (non-Javadoc)
     * save a user informations in DB
     * @see org.springframework.data.repository.CrudRepository#save(S)
     */
    <U extends UserInfo> U save(@NonNull U entity);

    /**
     * add a user-topic relationShip in DB
     * @param idUser the user id to add
     * @param idTopic the topic id to add
     */
    @Modifying
    @Transactional
    @Query(value="INSERT INTO TOPIC_USER (user_info_id,topic_id) VALUES (?1, ?2)", nativeQuery=true)
    public void addUserTopic(Long idUser, Long idTopic);

    /**
     * delete a user-topic relationShip in DB
     * @param idUser the user id to delete
     * @param idTopic the topic id to delete
     */
    @Modifying
    @Transactional
    @Query(value="DELETE FROM TOPIC_USER WHERE user_info_id=?1 AND topic_id=?2", nativeQuery=true)
    public void delUserTopic(Long idUser, Long idTopic);

}
