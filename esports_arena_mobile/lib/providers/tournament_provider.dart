import 'package:flutter/material.dart';
import '../models/tournament_model.dart';
import '../services/api_service.dart';

class TournamentProvider with ChangeNotifier {
  List<TournamentModel> _tournaments = [];
  List<TournamentModel> _joinedTournaments = [];
  bool _isLoading = false;

  List<TournamentModel> get tournaments => _tournaments;
  List<TournamentModel> get joinedTournaments => _joinedTournaments;
  bool get isLoading => _isLoading;

  Future<void> loadTournaments({String? game}) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await ApiService.getTournaments(game: game);
      if (response['success'] == true) {
        _tournaments = (response['tournaments'] as List)
            .map((json) => TournamentModel.fromJson(json))
            .toList();
      }
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> loadJoinedTournaments() async {
    try {
      final response = await ApiService.getJoinedTournaments();
      if (response['success'] == true) {
        _joinedTournaments = (response['tournaments'] as List)
            .map((json) => TournamentModel.fromJson(json['tournamentId']))
            .toList();
        notifyListeners();
      }
    } catch (e) {
      // Handle error
    }
  }

  Future<Map<String, dynamic>> getTournamentDetails(String id) async {
    return await ApiService.getTournamentDetails(id);
  }

  Future<Map<String, dynamic>> joinTournament(String tournamentId) async {
    final response = await ApiService.joinTournament(tournamentId);
    if (response['success'] == true) {
      await loadTournaments();
      await loadJoinedTournaments();
    }
    return response;
  }

  Future<Map<String, dynamic>> uploadScreenshot({
    required String tournamentId,
    required String imagePath,
    required int kills,
  }) async {
    return await ApiService.uploadScreenshot(
      tournamentId: tournamentId,
      imagePath: imagePath,
      kills: kills,
    );
  }

  Future<List<dynamic>> getLeaderboard(String tournamentId) async {
    final response = await ApiService.getLeaderboard(tournamentId);
    if (response['success'] == true) {
      return response['leaderboard'] ?? [];
    }
    return [];
  }
}
