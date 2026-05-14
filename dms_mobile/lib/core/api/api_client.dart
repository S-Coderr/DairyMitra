import 'dart:convert';
import 'dart:typed_data';
import 'package:http/http.dart' as http;
import 'package:dms_mobile/core/auth/token_manager.dart';

class ApiException implements Exception {
  final int statusCode;
  final String errorCode;
  final String message;

  ApiException({
    required this.statusCode,
    required this.errorCode,
    required this.message,
  });

  @override
  String toString() => message;
}

class ApiClient {
  final TokenManager _tokenManager;
  final http.Client _httpClient;

  ApiClient({
    TokenManager? tokenManager,
    http.Client? httpClient,
  })  : _tokenManager = tokenManager ?? TokenManager(),
        _httpClient = httpClient ?? http.Client();

  Future<Map<String, String>> _getHeaders({bool auth = true}) async {
    final headers = <String, String>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (auth) {
      final token = await _tokenManager.getToken();
      if (token != null) {
        headers['Authorization'] = 'Bearer $token';
      }
    }
    return headers;
  }

  Future<dynamic> get(
    String url, {
    Map<String, String>? queryParams,
    bool auth = true,
  }) async {
    try {
      final uri = Uri.parse(url).replace(queryParameters: queryParams);
      final response = await _httpClient.get(
        uri,
        headers: await _getHeaders(auth: auth),
      );
      return _handleResponse(response);
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException(
        statusCode: 0,
        errorCode: 'NO_CONNECTION',
        message: 'Connection error: ${e.toString()}',
      );
    }
  }

  Future<dynamic> post(
    String url, {
    Map<String, dynamic>? body,
    bool auth = true,
  }) async {
    try {
      final response = await _httpClient.post(
        Uri.parse(url),
        headers: await _getHeaders(auth: auth),
        body: body != null ? jsonEncode(body) : null,
      );
      return _handleResponse(response);
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException(
        statusCode: 0,
        errorCode: 'NO_CONNECTION',
        message: 'Connection error: ${e.toString()}',
      );
    }
  }

  Future<dynamic> put(
    String url, {
    Map<String, dynamic>? body,
    bool auth = true,
  }) async {
    try {
      final response = await _httpClient.put(
        Uri.parse(url),
        headers: await _getHeaders(auth: auth),
        body: body != null ? jsonEncode(body) : null,
      );
      return _handleResponse(response);
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException(
        statusCode: 0,
        errorCode: 'NO_CONNECTION',
        message: 'Connection error: ${e.toString()}',
      );
    }
  }

  Future<dynamic> delete(
    String url, {
    bool auth = true,
  }) async {
    try {
      final response = await _httpClient.delete(
        Uri.parse(url),
        headers: await _getHeaders(auth: auth),
      );
      return _handleResponse(response);
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException(
        statusCode: 0,
        errorCode: 'NO_CONNECTION',
        message: 'Connection error: ${e.toString()}',
      );
    }
  }

  /// Multipart POST (for file uploads like payment proof)
  /// On web, pass fileBytes + fileName instead of file path
  Future<dynamic> postMultipart(
    String url, {
    required Map<String, String> fields,
    Uint8List? fileBytes,
    String? fileName,
    String fileFieldName = 'proof',
  }) async {
    try {
      final request = http.MultipartRequest('POST', Uri.parse(url));
      final token = await _tokenManager.getToken();
      if (token != null) {
        request.headers['Authorization'] = 'Bearer $token';
      }
      request.fields.addAll(fields);
      if (fileBytes != null && fileName != null) {
        request.files.add(http.MultipartFile.fromBytes(
          fileFieldName,
          fileBytes,
          filename: fileName,
        ));
      }

      final streamedResponse = await _httpClient.send(request);
      final response = await http.Response.fromStream(streamedResponse);
      return _handleResponse(response);
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException(
        statusCode: 0,
        errorCode: 'NO_CONNECTION',
        message: 'Connection error: ${e.toString()}',
      );
    }
  }

  /// Download raw bytes (for CSV export)
  Future<List<int>> downloadBytes(String url, {Map<String, String>? queryParams}) async {
    final uri = Uri.parse(url).replace(queryParameters: queryParams);
    final response = await _httpClient.get(
      uri,
      headers: await _getHeaders(),
    );
    if (response.statusCode == 200) {
      return response.bodyBytes;
    }
    throw ApiException(
      statusCode: response.statusCode,
      errorCode: 'DOWNLOAD_FAILED',
      message: 'Failed to download file',
    );
  }

  dynamic _handleResponse(http.Response response) {
    final body = response.body.isNotEmpty ? jsonDecode(response.body) : null;

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return body;
    }

    // Backend error format: { success: false, error: "CODE", message: "...", status: 401 }
    final errorCode = body?['error'] ?? 'UNKNOWN_ERROR';
    final message = body?['message'] ?? 'Something went wrong';

    throw ApiException(
      statusCode: response.statusCode,
      errorCode: errorCode,
      message: message,
    );
  }

  void dispose() {
    _httpClient.close();
  }
}
