import rules from "./password-rules.json";

const commonPasswords = new Set<string>(
  rules.commonPasswords,
);

export interface PasswordRule {
  id: string;
  label: string;
  passed: boolean;
}

interface Options {
  password: string;
  confirmation?: string;
  currentPassword?: string;
}

export function validatePassword({
  password,
  confirmation,
  currentPassword,
}: Options) {
  const checks: PasswordRule[] = [];

  if (rules.minimumLength > 0) {
    checks.push({
      id: "length",
      label: `Kamida ${rules.minimumLength} ta belgidan iborat`,
      passed: Array.from(password).length >= rules.minimumLength,
    });
  }

  if (rules.numericOnly) {
    checks.push({
      id: "numeric",
      label: "Faqat raqamlardan iborat emas",
      passed:
        password.length > 0 &&
        !/^\p{Nd}+$/u.test(password),
    });
  }

  if (commonPasswords.size > 0) {
    checks.push({
      id: "common",
      label: "Keng tarqalgan parollardan emas",
      passed:
        password.length > 0 &&
        !commonPasswords.has(password.trim().toLowerCase()),
    });
  }

  if (currentPassword !== undefined) {
    checks.push({
      id: "different",
      label: "Joriy paroldan farq qiladi",
      passed:
        password.length > 0 &&
        currentPassword.length > 0 &&
        password !== currentPassword,
    });
  }

  if (confirmation !== undefined) {
    checks.push({
      id: "confirmation",
      label: "Parollar bir-biriga mos",
      passed:
        password.length > 0 &&
        confirmation.length > 0 &&
        password === confirmation,
    });
  }

  const completed = checks.filter(
    (check) => check.passed,
  ).length;

  return {
    checks,
    completed,
    total: checks.length,

    valid:
      password.trim().length > 0 &&
      checks.every((check) => check.passed),

    percentage: checks.length
      ? Math.round((completed / checks.length) * 100)
      : 0,
  };
}
