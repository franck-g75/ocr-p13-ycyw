package com.ycyw.poc.exception;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import com.ycyw.poc.dto.MyResponseDto;

/**
 * Management of all returned errors in the app
 * ErrorManagement
 */
public class ErrorManagement {

    /**
     * static function
     * @param e the exception raised
     * @return the ResponseEntity adapted to the raised error
     */
    public static ResponseEntity<MyResponseDto> responseError(Exception e){

        MyResponseDto myResponseDto = new MyResponseDto(ErrorCode.SERVER_ERROR.getMessage(),ErrorCode.SERVER_ERROR.getCode(), null);

        if (e instanceof CustomException) {
            switch (((CustomException)e).getErrorCode().getHttpStatus()){
                case HttpStatus.UNAUTHORIZED : 
                    myResponseDto = new MyResponseDto(
                        ((CustomException)e).getErrorCode().getMessage(),
                        ((CustomException)e).getErrorCode().getCode(),
                        null
                    );
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(myResponseDto);
                case HttpStatus.BAD_REQUEST : 
                    myResponseDto = new MyResponseDto(
                        ((CustomException)e).getErrorCode().getMessage(),
                        ((CustomException)e).getErrorCode().getCode(),
                        null
                    );
                    return ResponseEntity.badRequest().body(myResponseDto);
                case HttpStatus.NOT_FOUND :
                    return ResponseEntity.notFound().build();
                case HttpStatus.INTERNAL_SERVER_ERROR : 
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(myResponseDto);
                default :
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(myResponseDto);
            } 
        } else if(e instanceof NumberFormatException) {
            myResponseDto = new MyResponseDto(
                "NUMBER_FORMAT_EXCEPTION",
                "Verify your parameter",
                null
            );
            return ResponseEntity.badRequest().body(myResponseDto);
        } else {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(myResponseDto);
        } 
    }
}
