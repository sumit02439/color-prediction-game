import 'package:flutter/material.dart';
import '../models/user_model.dart';
import '../services/api_service.dart';

class AuthProvider with ChangeNotifier {
  UserModel? _user;
  bool _isAuthenticated = false;
  bool _isLoading = false;

  UserModel? get user => _user;
  bool get isAuthenticated => _isAuthenticated;
  bool get isLoading => _isLoading;

  Future<void> checkAuthStatus() async {
    final token = await ApiService.getToken();
    if (token != null) {
      try {
        await loadUserProfile();
        _isAuthenticated = true;
      } catch (e) {
        _isAuthenticated = false;
        await ApiService.removeToken();
      }
    }
    notifyListeners();
  }

  Future<Map<String, dynamic>> sendOtp(String phone) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await ApiService.sendOtp(phone);
      return response;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<Map<String, dynamic>> verifyOtp({
    required String phone,
    required String otp,
    String? name,
    String? gameId,
  }) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await ApiService.verifyOtp(
        phone: phone,
        otp: otp,
        name: name,
        gameId: gameId,
      );

      if (response['success'] == true) {
        await ApiService.saveToken(response['token']);
        _user = UserModel.fromJson(response['user']);
        _isAuthenticated = true;
      }

      return response;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> loadUserProfile() async {
    try {
      final response = await ApiService.getUserProfile();
      if (response['success'] == true) {
        _user = UserModel.fromJson(response['user']);
        notifyListeners();
      }
    } catch (e) {
      throw Exception('Failed to load profile');
    }
  }

  Future<void> updateProfile({String? name, String? gameId}) async {
    try {
      final response = await ApiService.updateProfile(
        name: name,
        gameId: gameId,
      );
      if (response['success'] == true) {
        _user = UserModel.fromJson(response['user']);
        notifyListeners();
      }
    } catch (e) {
      throw Exception('Failed to update profile');
    }
  }

  Future<void> logout() async {
    await ApiService.removeToken();
    _user = null;
    _isAuthenticated = false;
    notifyListeners();
  }
}
