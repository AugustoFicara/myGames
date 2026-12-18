package my.projects.mygames.controller;

import my.projects.mygames.config.JwtUtil;
import my.projects.mygames.model.Usuario;
import my.projects.mygames.repository.UsuarioRepository;
import my.projects.mygames.service.EmailService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailService emailService;

    public AuthController(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil, EmailService emailService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.emailService = emailService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String email = body.get("email");
        String password = body.get("password");

        if (usuarioRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ese email ya está registrado"));
        }
        if (usuarioRepository.existsByUsername(username)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ese nombre de usuario ya está en uso"));
        }

        String verificationToken = UUID.randomUUID().toString();

        Usuario nuevo = new Usuario();
        nuevo.setUsername(username);
        nuevo.setEmail(email);
        nuevo.setPassword(passwordEncoder.encode(password));
        nuevo.setEnabled(false);
        nuevo.setVerificationToken(verificationToken);
        usuarioRepository.save(nuevo);

        try {
            emailService.sendVerificationEmail(email, username, verificationToken);
        } catch (Exception e) {
            usuarioRepository.delete(nuevo);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "No se pudo enviar el correo de confirmación. Intentá de nuevo."));
        }

        return ResponseEntity.ok(Map.of(
                "message", "¡Cuenta creada! Revisá tu correo (o spam) para confirmar tu cuenta antes de iniciar sesión."
        ));
    }

    @GetMapping("/verify")
    public ResponseEntity<?> verifyAccount(@RequestParam String token) {
        return usuarioRepository.findByVerificationToken(token)
                .map(usuario -> {
                    usuario.setEnabled(true);
                    usuario.setVerificationToken(null);
                    usuarioRepository.save(usuario);
                    return ResponseEntity.ok(Map.of("message", "¡Cuenta confirmada! Ya podés iniciar sesión."));
                })
                .orElse(ResponseEntity.badRequest().body(Map.of("message", "El enlace es inválido o ya fue utilizado.")));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        Optional<Usuario> usuarioOpt = usuarioRepository.findByEmail(email);

        if (usuarioOpt.isEmpty() || !passwordEncoder.matches(password, usuarioOpt.get().getPassword())) {
            return ResponseEntity.status(401).body(Map.of("message", "Email o contraseña incorrectos"));
        }

        Usuario usuario = usuarioOpt.get();
        if (!usuario.isEnabled()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Debés confirmar tu correo electrónico antes de iniciar sesión."));
        }

        String token = jwtUtil.generateToken(usuario.getEmail());
        return ResponseEntity.ok(Map.of("token", token, "username", usuario.getUsername()));
    }

    @GetMapping("/ping")
    public ResponseEntity<?> ping() {
        return ResponseEntity.ok(Map.of("status", "ok"));
    }

}