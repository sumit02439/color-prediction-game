class UserModel {
  final String id;
  final String phone;
  final String name;
  final String uid;
  final String gameId;
  final double walletBalance;

  UserModel({
    required this.id,
    required this.phone,
    required this.name,
    required this.uid,
    required this.gameId,
    required this.walletBalance,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'] ?? json['_id'] ?? '',
      phone: json['phone'] ?? '',
      name: json['name'] ?? '',
      uid: json['uid'] ?? '',
      gameId: json['gameId'] ?? '',
      walletBalance: (json['walletBalance'] ?? 0).toDouble(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'phone': phone,
      'name': name,
      'uid': uid,
      'gameId': gameId,
      'walletBalance': walletBalance,
    };
  }
}
