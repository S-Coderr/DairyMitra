import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:dms_mobile/app.dart';

void main() {
  testWidgets('App launches', (WidgetTester tester) async {
    await tester.pumpWidget(const DmsApp());
    expect(find.byType(MaterialApp), findsOneWidget);
  });
}
