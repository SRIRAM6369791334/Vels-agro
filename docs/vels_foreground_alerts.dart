// Android integration for the real Flutter app. Requires firebase_messaging
// and flutter_local_notifications 23.2.x. Install once after Firebase init.
import 'dart:async';
import 'dart:collection';
import 'dart:convert';

import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';

class VelsForegroundAlerts {
  VelsForegroundAlerts._();

  static const channelId = 'vels_alerts';
  static const _channel = AndroidNotificationChannel(
    channelId,
    'Vels Agro alerts',
    description: 'Account, order and payment updates',
    importance: Importance.high,
  );
  static final _seen = LinkedHashSet<String>();
  static StreamSubscription<RemoteMessage>? _subscription;

  // Pass the app's initialized plugin to retain its notification tap handler.
  static Future<void> start({
    required FlutterLocalNotificationsPlugin notifications,
    required VoidCallback refreshInbox,
    required bool Function() isSignedIn,
  }) async {
    if (kIsWeb || defaultTargetPlatform != TargetPlatform.android) return;
    final android = notifications.resolvePlatformSpecificImplementation<
        AndroidFlutterLocalNotificationsPlugin>();
    if (android == null) return;
    await android.createNotificationChannel(_channel);
    _subscription ??= FirebaseMessaging.onMessage.listen((message) async {
      if (!isSignedIn()) return;
      final alert = message.notification;
      final id = message.data['notificationId']?.toString();
      if (alert == null || id == null || id.isEmpty || !_seen.add(id)) return;
      if (_seen.length > 128) _seen.remove(_seen.first);
      // The server already saved an inbox row. Just reload it.
      try {
        refreshInbox();
      } catch (_) {
        debugPrint('Inbox refresh failed');
      }
      try {
        if (await android.areNotificationsEnabled() != true || !isSignedIn()) return;
        await notifications.show(
          id: (int.tryParse(id) ?? id.hashCode) & 0x7fffffff,
          title: alert.title,
          body: alert.body,
          notificationDetails: const NotificationDetails(
            android: AndroidNotificationDetails(
              channelId,
              'Vels Agro alerts',
              channelDescription: 'Account, order and payment updates',
              importance: Importance.high,
              priority: Priority.high,
              onlyAlertOnce: true,
              visibility: NotificationVisibility.private,
            ),
          ),
          payload: jsonEncode({
            'notificationId': id,
            'deepLink': message.data['deepLink'],
          }),
        );
      } catch (_) {
        _seen.remove(id);
        debugPrint('Unable to display foreground notification');
      }
    });
  }

  static Future<void> stop() async {
    await _subscription?.cancel();
    _subscription = null;
    _seen.clear();
  }
}
