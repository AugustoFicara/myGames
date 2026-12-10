package my.projects.mygames.controller;

import my.projects.mygames.model.Game;
import my.projects.mygames.model.Usuario;
import my.projects.mygames.repository.GameRepository;
import my.projects.mygames.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/games")
@CrossOrigin(origins = "*")
public class GameController {

    @Autowired
    private GameRepository gameRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @GetMapping
    public List<Game> getAllGames(Authentication auth) {
        Usuario usuario = usuarioRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        return gameRepository.findByUsuarioId(usuario.getId());
    }

    @PostMapping
    public ResponseEntity<Game> createGame(@RequestBody Game game, Authentication auth) {
        if (game.getScore() < 0 || game.getScore() > 100) {
            return ResponseEntity.badRequest().build();
        }

        Usuario usuario = usuarioRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        game.setUsuario(usuario);

        // Si lo guardás como Terminado o Platinado y no mandaste fecha, pone la de hoy
        if (("Terminado".equals(game.getStatus()) || "Platinado".equals(game.getStatus()))
                && game.getDateCompleted() == null) {
            game.setDateCompleted(LocalDate.now());
        }

        Game savedGame = gameRepository.save(game);
        return ResponseEntity.ok(savedGame);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Game> updateGame(@PathVariable Long id, @RequestBody Game updatedGame, Authentication auth) {
        if (updatedGame.getScore() < 0 || updatedGame.getScore() > 100) {
            return ResponseEntity.badRequest().build();
        }

        Usuario usuario = usuarioRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        return gameRepository.findById(id)
                .map(game -> {
                    if (game.getUsuario() == null || !game.getUsuario().getId().equals(usuario.getId())) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN).<Game>build();
                    }

                    game.setTitle(updatedGame.getTitle());
                    game.setPlatform(updatedGame.getPlatform());
                    game.setScore(updatedGame.getScore());
                    game.setStatus(updatedGame.getStatus());
                    game.setCoverUrl(updatedGame.getCoverUrl());
                    game.setReview(updatedGame.getReview());

                    if (("Terminado".equals(updatedGame.getStatus()) || "Platinado".equals(updatedGame.getStatus()))
                            && game.getDateCompleted() == null) {
                        game.setDateCompleted(LocalDate.now());
                    }

                    Game saved = gameRepository.save(game);
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGame(@PathVariable Long id, Authentication auth) {
        Usuario usuario = usuarioRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        return gameRepository.findById(id)
                .map(game -> {
                    // Verifica que el juego pertenezca al usuario que intenta borrarlo
                    if (game.getUsuario() == null || !game.getUsuario().getId().equals(usuario.getId())) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN).<Void>build();
                    }
                    gameRepository.delete(game);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}