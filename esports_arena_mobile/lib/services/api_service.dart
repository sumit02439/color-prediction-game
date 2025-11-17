import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ApiService {
  static const String baseUrl = 'http://localhost:5000/api';
  
  static Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('token');
  }

  static Future<void> saveToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('token', token);
  }

  static Future<void> removeToken() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
  }

  static Future<Map<String, String>> getHeaders() async {
    final token = await getToken();
    return {
      'Content-Type': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  // Auth APIs
  static Future<Map<String, dynamic>> sendOtp(String phone) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/send-otp'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'phone': phone}),
    );
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> verifyOtp({
    required String phone,
    required String otp,
    String? name,
    String? gameId,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/verify-otp'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'phone': phone,
        'otp': otp,
        if (name != null) 'name': name,
        if (gameId != null) 'gameId': gameId,
      }),
    );
    return jsonDecode(response.body);
  }

  // User APIs
  static Future<Map<String, dynamic>> getUserProfile() async {
    final response = await http.get(
      Uri.parse('$baseUrl/users/profile'),
      headers: await getHeaders(),
    );
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> updateProfile({
    String? name,
    String? gameId,
  }) async {
    final response = await http.put(
      Uri.parse('$baseUrl/users/profile'),
      headers: await getHeaders(),
      body: jsonEncode({
        if (name != null) 'name': name,
        if (gameId != null) 'gameId': gameId,
      }),
    );
    return jsonDecode(response.body);
  }

  // Tournament APIs
  static Future<Map<String, dynamic>> getTournaments({String? game}) async {
    var url = '$baseUrl/tournaments';
    if (game != null) url += '?game=$game';
    
    final response = await http.get(
      Uri.parse(url),
      headers: await getHeaders(),
    );
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> getTournamentDetails(String id) async {
    final response = await http.get(
      Uri.parse('$baseUrl/tournaments/$id'),
      headers: await getHeaders(),
    );
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> getJoinedTournaments() async {
    final response = await http.get(
      Uri.parse('$baseUrl/tournaments/user/joined'),
      headers: await getHeaders(),
    );
    return jsonDecode(response.body);
  }

  // Wallet APIs
  static Future<Map<String, dynamic>> getWalletBalance() async {
    final response = await http.get(
      Uri.parse('$baseUrl/wallet/balance'),
      headers: await getHeaders(),
    );
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> addMoney(double amount) async {
    final response = await http.post(
      Uri.parse('$baseUrl/wallet/add-money'),
      headers: await getHeaders(),
      body: jsonEncode({'amount': amount}),
    );
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> getTransactionHistory() async {
    final response = await http.get(
      Uri.parse('$baseUrl/wallet/history'),
      headers: await getHeaders(),
    );
    return jsonDecode(response.body);
  }

  // Participant APIs
  static Future<Map<String, dynamic>> joinTournament(String tournamentId) async {
    final response = await http.post(
      Uri.parse('$baseUrl/participants/join/$tournamentId'),
      headers: await getHeaders(),
    );
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> uploadScreenshot({
    required String tournamentId,
    required String imagePath,
    required int kills,
  }) async {
    var request = http.MultipartRequest(
      'POST',
      Uri.parse('$baseUrl/participants/upload-screenshot/$tournamentId'),
    );
    
    final token = await getToken();
    if (token != null) {
      request.headers['Authorization'] = 'Bearer $token';
    }
    
    request.files.add(await http.MultipartFile.fromPath('screenshot', imagePath));
    request.fields['kills'] = kills.toString();
    
    final streamedResponse = await request.send();
    final response = await http.Response.fromStream(streamedResponse);
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> getLeaderboard(String tournamentId) async {
    final response = await http.get(
      Uri.parse('$baseUrl/participants/leaderboard/$tournamentId'),
      headers: await getHeaders(),
    );
    return jsonDecode(response.body);
  }

  // Withdraw APIs
  static Future<Map<String, dynamic>> createWithdrawRequest({
    required double amount,
    required String upiId,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/withdraw/request'),
      headers: await getHeaders(),
      body: jsonEncode({
        'amount': amount,
        'upiId': upiId,
      }),
    );
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> getWithdrawRequests() async {
    final response = await http.get(
      Uri.parse('$baseUrl/withdraw/my-requests'),
      headers: await getHeaders(),
    );
    return jsonDecode(response.body);
  }
}
