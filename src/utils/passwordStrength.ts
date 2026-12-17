export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3;
  label: string;
  color: string;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return { score: 0, label: '', color: '#D7E1DA' };
  }
  if (password.length < 6) {
    return { score: 1, label: 'Fraca', color: '#912924' };
  }
  const hasLetter = /[A-Za-z]/.test(password);
  const hasDigit = /\d/.test(password);
  if ((password.length >= 10 && hasLetter && hasDigit) || password.length >= 12) {
    return { score: 3, label: 'Forte', color: '#0D5931' };
  }
  return { score: 2, label: 'Média', color: '#FFAF42' };
}
