export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_10_DIGIT_REGEX = /^\d{10}$/;
const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx'];
export const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Strips all non-numeric characters and caps length at 10 digits.
 */
export function sanitizeMobileInput(value: string): string {
  return value.replace(/\D/g, '').slice(0, 10);
}

/**
 * Validates that a mobile number consists of exactly 10 digits.
 */
export function validateMobileNumber(digits: string): ValidationResult {
  const cleaned = digits.trim();
  if (!cleaned) {
    return { valid: false, error: 'Mobile number is required.' };
  }
  if (!MOBILE_10_DIGIT_REGEX.test(cleaned)) {
    return { valid: false, error: 'Enter a valid 10-digit mobile number (numbers only).' };
  }
  return { valid: true };
}

/**
 * Validates email format (e.g. name@domain.com).
 */
export function validateEmail(email: string): ValidationResult {
  const trimmed = email.trim();
  if (!trimmed) {
    return { valid: false, error: 'Email ID is required.' };
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return { valid: false, error: 'Enter a valid email address (e.g. anjali@gmail.com).' };
  }
  return { valid: true };
}

/**
 * Validates resume file type (.pdf, .doc, .docx) and size (<= 5MB).
 */
export function validateResumeFile(file: { name: string; size: number }): ValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = ALLOWED_RESUME_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

  if (!hasAllowedExtension) {
    return {
      valid: false,
      error: 'Only PDF, DOC, or DOCX resume files are allowed.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'Selected file appears to be empty.',
    };
  }

  if (file.size > MAX_RESUME_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Resume file size must be 5 MB or less.',
    };
  }

  return { valid: true };
}

/**
 * Formats byte count into human-readable KB/MB string.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Validates user account password (minimum 6 characters).
 */
export function validatePassword(password: string): ValidationResult {
  if (!password || password.length < 6) {
    return { valid: false, error: 'Password must be at least 6 characters.' };
  }
  if (password.length > 128) {
    return { valid: false, error: 'Password must be 128 characters or fewer.' };
  }
  return { valid: true };
}

