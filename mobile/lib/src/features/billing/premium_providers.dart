import 'dart:async';

import 'package:cloud_functions/cloud_functions.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:in_app_purchase/in_app_purchase.dart';

import '../../core/network/firebase_providers.dart';
import '../auth/presentation/auth_providers.dart';

const premiumProductId = String.fromEnvironment('PLAY_PREMIUM_PRODUCT_ID', defaultValue: 'roots_premium_monthly');
const playPackageName = String.fromEnvironment('PLAY_PACKAGE_NAME', defaultValue: 'com.example.roots_learning_app');

class PremiumController {
  PremiumController(this._inAppPurchase, this._functions, this._ref) {
    _purchaseSub = _inAppPurchase.purchaseStream.listen(_onPurchaseUpdates);
  }

  final InAppPurchase _inAppPurchase;
  final FirebaseFunctions _functions;
  final Ref _ref;
  StreamSubscription<List<PurchaseDetails>>? _purchaseSub;

  Future<void> startPremiumPurchase() async {
    final uid = _ref.read(authStateProvider).value;
    if (uid == null) throw StateError('User must be signed in');

    final available = await _inAppPurchase.isAvailable();
    if (!available) throw StateError('Billing service is not available');

    final response = await _inAppPurchase.queryProductDetails({premiumProductId});
    if (response.notFoundIDs.isNotEmpty || response.productDetails.isEmpty) {
      throw StateError('Premium product not found in Play Console');
    }

    final details = response.productDetails.first;
    final param = PurchaseParam(productDetails: details);
    await _inAppPurchase.buyNonConsumable(purchaseParam: param);
  }

  Future<void> _onPurchaseUpdates(List<PurchaseDetails> purchases) async {
    final uid = _ref.read(authStateProvider).value;
    if (uid == null) return;

    for (final purchase in purchases) {
      if (purchase.productID != premiumProductId) continue;
      if (purchase.status != PurchaseStatus.purchased && purchase.status != PurchaseStatus.restored) continue;

      final token = purchase.verificationData.serverVerificationData;
      if (token.isEmpty) continue;

      final callable = _functions.httpsCallable('verifyPlayPurchase');
      await callable.call({
        'packageName': playPackageName,
        'productId': premiumProductId,
        'purchaseToken': token,
      });

      if (purchase.pendingCompletePurchase) {
        await _inAppPurchase.completePurchase(purchase);
      }
    }
  }

  void dispose() {
    _purchaseSub?.cancel();
  }
}

final inAppPurchaseProvider = Provider<InAppPurchase>((ref) => InAppPurchase.instance);

final premiumControllerProvider = Provider<PremiumController>((ref) {
  final controller = PremiumController(ref.watch(inAppPurchaseProvider), ref.watch(functionsProvider), ref);
  ref.onDispose(controller.dispose);
  return controller;
});
