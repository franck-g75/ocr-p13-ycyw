package com.ycyw.poc.models;

import java.util.List;

import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Table(name = "USER_INFO")
@Entity
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@EqualsAndHashCode(of = {"id"})
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = {"messages"})
public class UserInfo {
    
    /**
     * user id 
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * username (can be used to log in)
     */
    @NotBlank(message="Le nom d'utilisateur ne doit pas être vide.")
    @Size(max = 20, min=2, message="La taille du nom d'utilisateur doit être comprise entre 2 et 20 caractères.")
    private String username;

    /**
     * email (can be used to log in)
     */
    @NotBlank(message="L'email ne doit pas être vide.")
    @Email(message= "L'email doit être corectement formatté.")
    @Size(max = 50, min=6, message="La taille de l'email doit être comprise entre 6 et 50 caractères.")
    private String email;

    /**
     * the password is hashed in DB (that's why 500)
     */
    @Size(max = 500, message="La taille du mot de passe doit être comprise entre 8 et 500 caractères.")
    @NotBlank(message = "Le mot de passe ne doit pas être vide.")
    private String pwd;

    /**
     * the posts writen by the user
     */
    @OneToMany (mappedBy="user", cascade=CascadeType.ALL, orphanRemoval=true)
    private List<Message> messages;
    
}
