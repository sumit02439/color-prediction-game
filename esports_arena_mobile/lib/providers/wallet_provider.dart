import 'package:flutter/material.dart';
import '../models/transaction_model.dart';
import '../services/api_service.dart';

class WalletProvider with ChangeNotifier {
  double _balance = 0.0;
  List<TransactionModel> _transactions = [];
  bool _isLoading = false;

  double get balance => _balance;
  List<TransactionModel> get transactions => _transactions;
  bool get isLoading => _isLoading;

  Future<void> loadBalance() async {
    try {
      final response = await ApiService.getWalletBalance();
      if (response['success'] == true) {
        _balance = (response['balance'] ?? 0).toDouble();
        notifyListeners();
      }
    } catch (e) {
      // Handle error
    }
  }

  Future<Map<String, dynamic>> addMoney(double amount) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await ApiService.addMoney(amount);
      if (response['success'] == true) {
        _balance = (response['balance'] ?? 0).toDouble();
        await loadTransactionHistory();
      }
      return response;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> loadTransactionHistory() async {
    try {
      final response = await ApiService.getTransactionHistory();
      if (response['success'] == true) {
        _transactions = (response['transactions'] as List)
            .map((json) => TransactionModel.fromJson(json))
            .toList();
        notifyListeners();
      }
    } catch (e) {
      // Handle error
    }
  }

  Future<Map<String, dynamic>> createWithdrawRequest({
    required double amount,
    required String upiId,
  }) async {
    return await ApiService.createWithdrawRequest(
      amount: amount,
      upiId: upiId,
    );
  }

  Future<List<dynamic>> getWithdrawRequests() async {
    final response = await ApiService.getWithdrawRequests();
    if (response['success'] == true) {
      return response['requests'] ?? [];
    }
    return [];
  }
}
