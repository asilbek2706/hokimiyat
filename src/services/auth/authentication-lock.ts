let pending = false;

export async function runAuthentication<T>(
  operation: () => Promise<T>,
): Promise<T> {
  if (pending) {
    throw new Error(
      "Autentifikatsiya davom etmoqda. Biroz kuting.",
    );
  }

  pending = true;

  try {
    return await operation();
  } finally {
    pending = false;
  }
}
