package com.ycyw.poc.security.services;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ycyw.poc.exception.CustomException;
import com.ycyw.poc.exception.ErrorCode;
import com.ycyw.poc.models.UserInfo;
import com.ycyw.poc.repository.UserInfoRepository;

@Service 
public class UserDetailsServiceImpl implements UserDetailsService{


    UserInfoRepository userRepository;

    UserDetailsServiceImpl(UserInfoRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        UserInfo user = userRepository.findByUsername(username)
            .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));

        return UserDetailsImpl
                .builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .password(user.getPwd())
                .build();
    }


}
