package my.projects.mygames.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;
import java.util.Map;

@Service
public class EmailService {

    @Value("${MAILJET_API_KEY}")
    private String apiKey;

    @Value("${MAILJET_SECRET_KEY}")
    private String secretKey;

    @Value("${SENDER_EMAIL}")
    private String senderEmail;

    @Value("${FRONTEND_URL:http://localhost:5173}")
    private String frontendUrl;

    private final RestClient restClient = RestClient.create();

    public void sendVerificationEmail(String toEmail, String username, String token) {
        String verifyLink = frontendUrl + "?verifyToken=" + token;
        String authHeader = "Basic " + Base64.getEncoder()
                .encodeToString((apiKey + ":" + secretKey).getBytes(StandardCharsets.UTF_8));

        String htmlContent = """
                <div style="font-family: Arial, sans-serif; background-color: #121212; color: #ffffff; padding: 30px; border-radius: 10px; max-width: 500px; margin: auto;">
                    <h2 style="color: #198754; margin-bottom: 10px;">¡Bienvenido a MyGames 2027, %s!</h2>
                    <p style="color: #cccccc; line-height: 1.5;">
                        Tu cuenta ya casi está lista. Hacé clic en el siguiente botón para confirmar tu correo y empezar a cargar tu colección:
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="%s" style="background-color: #198754; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                            Confirmar mi cuenta
                        </a>
                    </div>
                    <p style="color: #777777; font-size: 12px;">
                        Si no creaste esta cuenta, podés ignorar este mensaje.
                    </p>
                </div>
                """.formatted(username, verifyLink);

        Map<String, Object> message = Map.of(
                "From", Map.of("Email", senderEmail, "Name", "MyGames 2027"),
                "To", List.of(Map.of("Email", toEmail, "Name", username)),
                "Subject", "Confirmá tu cuenta en MyGames 2027",
                "HTMLPart", htmlContent
        );

        Map<String, Object> body = Map.of("Messages", List.of(message));

        restClient.post()
                .uri("https://api.mailjet.com/v3.1/send")
                .header("Authorization", authHeader)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .toBodilessEntity();
    }
}