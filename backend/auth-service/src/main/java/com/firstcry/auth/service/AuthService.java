package com.firstcry.auth.service;

import com.firstcry.auth.dto.*;

import java.util.List;
import java.util.Map;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    UserDto getCurrentUser(String email);
    UserDto updateProfile(String email, UserDto userDto);
    void changePassword(String email, ChangePasswordRequest request);
    void forgotPassword(ForgotPasswordRequest request);
    boolean verifyResetToken(String token);
    void resetPassword(ResetPasswordRequest request);
    List<UserDto> getAllUsers();
    UserDto updateUserRole(Long userId, String roleName);
    void deleteUser(Long userId, String currentAdminEmail);
    Map<String, Object> getAdminStats();
}
