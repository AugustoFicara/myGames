package my.projects.mygames.repository;

import my.projects.mygames.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    Optional<Usuario> findByVerificationToken(String verificationToken);

    boolean existsByEmail(String email);

    boolean existsByUsername(String username);

}
