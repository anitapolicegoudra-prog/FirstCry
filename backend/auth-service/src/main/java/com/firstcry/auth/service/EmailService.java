package com.firstcry.auth.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${app.mail.from:no-reply@firstcry.local}")
    private String fromAddress;

    public boolean isSmtpConfigured() {
        return mailSender != null
                && mailUsername != null && !mailUsername.isBlank()
                && mailPassword != null && !mailPassword.isBlank();
    }

    public void sendPasswordResetEmail(String toEmail, String fullName, String resetLink) {
        if (!isSmtpConfigured()) {
            logger.warn("SMTP credentials (MAIL_USERNAME / MAIL_PASSWORD) are not configured. "
                    + "Skipping email send for {}. Reset link generated for local verification.", toEmail);
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(toEmail);
            helper.setSubject("FirstCry Password Reset Request");

            String safeName = (fullName != null && !fullName.isBlank()) ? fullName : "Parent";
            String html = "<div style='font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #FFF0D9; padding: 28px; border-radius: 16px;'>"
                    + "<div style='background: #FFFFFF; padding: 28px; border-radius: 12px; border: 1px solid #F4A6B8;'>"
                    + "<h2 style='color: #79536B; margin-top: 0;'>FirstCry Password Reset</h2>"
                    + "<p style='color: #5B454B;'>Hello " + escapeHtml(safeName) + ",</p>"
                    + "<p style='color: #5B454B;'>We received a request to reset your FirstCry account password. Click the button below to choose a new password. This link expires in <strong>15 minutes</strong> and can only be used once.</p>"
                    + "<div style='text-align: center; margin: 24px 0;'>"
                    + "<a href='" + resetLink + "' style='background: #F4A6B8; color: #5B454B; padding: 12px 26px; border-radius: 24px; text-decoration: none; font-weight: bold; display: inline-block;'>Reset Password</a>"
                    + "</div>"
                    + "<p style='color: #5B454B; font-size: 13px;'>If you did not request this, you can safely ignore this email.</p>"
                    + "<hr style='border: none; border-top: 1px solid #f0e4d8; margin: 20px 0;' />"
                    + "<p style='color: #79536B; font-size: 12px;'>FirstCry — Little Moments, Big Happiness!</p>"
                    + "</div></div>";

            helper.setText(html, true);
            mailSender.send(message);
            logger.info("Password reset email sent to {}", toEmail);
        } catch (Exception ex) {
            logger.error("Failed to send password reset email to {}: {}", toEmail, ex.getMessage());
            throw new RuntimeException("Unable to send password reset email right now. Please try again later.");
        }
    }

    private String escapeHtml(String input) {
        return input.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }
}
