/**
 * Builds JSON body for /users/signup and /users/signin (email or mobile + password).
 */
export function buildAuthPayload(userData) {
  // Backward compatible: old screens used `identifier`; newer screens may pass `email` + `mobileNo`.
  const rawEmail = String(userData.email ?? "").trim();
  const rawMobile = String(userData.mobileNo ?? "").trim();
  const id = String(userData.identifier ?? "").trim();

  const email = rawEmail || (id.includes("@") ? id : "");
  // For mobile, accept input like "+91 98765-43210" and normalize to last 10 digits.
  const mobileCandidate = rawMobile || (email ? "" : id);
  const mobileDigits = String(mobileCandidate).replace(/\D/g, "");
  const mobileNo =
    mobileDigits.length >= 10 ? mobileDigits.slice(-10) : mobileDigits;
  const payload = {
    email: email || undefined,
    mobileNo: mobileNo && mobileNo.length === 10 ? mobileNo : undefined,
    password: userData.password,
  };
  Object.keys(payload).forEach((key) => {
    if (payload[key] === undefined) delete payload[key];
  });
  return payload;
}

export function getApiErrorMessage(error) {
  const d = error?.response?.data;
  if (typeof d === "string" && d.trim()) return d;
  if (d?.message) return d.message;
  // Spring Boot error payload often uses `error` for the short reason (e.g., "Conflict")
  // and may omit `message` depending on configuration.
  if (d?.error && typeof d.error === "string" && d.error.trim()) return d.error;
  if (typeof error?.message === "string" && error.message.trim()) {
    // Axios generic errors like "Request failed with status code 401"
    // shouldn't be shown to end users when the backend didn't provide a message.
    if (/^Request failed with status code \d{3}$/.test(error.message.trim())) {
      return "Request failed. Please try again.";
    }
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
