class TournamentModel {
  final String id;
  final String title;
  final String game;
  final double entryFee;
  final double prizePool;
  final DateTime matchTime;
  final int maxParticipants;
  final int currentParticipants;
  final String roomId;
  final String roomPassword;
  final String status;
  final String map;
  final String type;

  TournamentModel({
    required this.id,
    required this.title,
    required this.game,
    required this.entryFee,
    required this.prizePool,
    required this.matchTime,
    required this.maxParticipants,
    required this.currentParticipants,
    required this.roomId,
    required this.roomPassword,
    required this.status,
    required this.map,
    required this.type,
  });

  factory TournamentModel.fromJson(Map<String, dynamic> json) {
    return TournamentModel(
      id: json['_id'] ?? '',
      title: json['title'] ?? '',
      game: json['game'] ?? '',
      entryFee: (json['entryFee'] ?? 0).toDouble(),
      prizePool: (json['prizePool'] ?? 0).toDouble(),
      matchTime: DateTime.parse(json['matchTime']),
      maxParticipants: json['maxParticipants'] ?? 0,
      currentParticipants: json['currentParticipants'] ?? 0,
      roomId: json['roomId'] ?? '',
      roomPassword: json['roomPassword'] ?? '',
      status: json['status'] ?? 'upcoming',
      map: json['map'] ?? '',
      type: json['type'] ?? '',
    );
  }
}
