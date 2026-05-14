class Validators {
  static String? required(String? value, [String field = 'This field']) {
    if (value == null || value.trim().isEmpty) {
      return '$field is required';
    }
    return null;
  }

  static String? email(String? value) {
    if (value == null || value.isEmpty) return null; // Email is optional
    final regex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    if (!regex.hasMatch(value)) {
      return 'Enter a valid email';
    }
    return null;
  }

  static String? phone(String? value) {
    if (value == null || value.isEmpty) return null; // Phone is optional
    final regex = RegExp(r'^[6-9]\d{9}$');
    if (!regex.hasMatch(value)) {
      return 'Enter a valid 10-digit phone number';
    }
    return null;
  }

  static String? password(String? value) {
    if (value == null || value.isEmpty) {
      return 'Password is required';
    }
    if (value.length < 6) {
      return 'Password must be at least 6 characters';
    }
    return null;
  }

  static String? number(String? value, [String field = 'Value']) {
    if (value == null || value.isEmpty) {
      return '$field is required';
    }
    if (double.tryParse(value) == null) {
      return 'Enter a valid number';
    }
    return null;
  }

  static String? positiveNumber(String? value, [String field = 'Value']) {
    final numberError = number(value, field);
    if (numberError != null) return numberError;
    if (double.parse(value!) <= 0) {
      return '$field must be greater than 0';
    }
    return null;
  }

  static String? contactRequired(String? email, String? phone) {
    if ((email == null || email.isEmpty) && (phone == null || phone.isEmpty)) {
      return 'Email or phone is required';
    }
    return null;
  }
}
