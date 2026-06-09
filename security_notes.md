# Security Notes: JWT & Authentication Best Practices

This guide outlines security practices, token storage trade-offs, and common pitfalls to avoid when implementing JWT-based authentication in modern web applications.

---

## 1. Token Storage: Local Storage vs. Cookies

Where you store JWTs on the client side has direct security implications regarding two primary web vulnerabilities: **Cross-Site Scripting (XSS)** and **Cross-Site Request Forgery (CSRF)**.

### Local Storage / Session Storage
* **How it works:** Token is saved in the browser's web storage and manual headers (e.g., `Authorization: Bearer <token>`) are attached to API requests.
* **XSS Vulnerability (High Risk):** Any malicious script (from compromised third-party npm packages, CDN scripts, or input injection) running on your page can access `localStorage.getItem('token')`. Once stolen, attackers can impersonate the user from anywhere.
* **CSRF Vulnerability (None):** Because web storage is not sent automatically by the browser, CSRF attacks cannot succeed.
* **Verdict:** ❌ **Not Recommended** for sensitive, long-lived sessions due to severe XSS risks.

### HTTP-Only Cookies (Recommended)
* **How it works:** The backend sets the token in a cookie with the `HttpOnly` flag. The browser automatically sends this cookie with subsequent requests to the API domain.
* **XSS Vulnerability (Mitigated):** Client-side JavaScript *cannot* read or write HTTP-Only cookies (e.g., `document.cookie` returns empty for it). Even in the presence of an XSS vulnerability, the token itself cannot be stolen via JS.
* **CSRF Vulnerability (Risk present, but manageable):** Since cookies are automatically sent, a user clicking a malicious external link could trigger unauthorized requests.
* **Verdict:**  **Recommended** when combined with modern CSRF protections (such as `SameSite` flags).

---

## 2. Securing HTTP-Only Cookies

To make HTTP-only cookies robust, configure these flags when signing/issuing the cookie:

```javascript
res.cookie('token', token, {
  httpOnly: true,             // Prevents client-side JS access (mitigates XSS)
  secure: true,               // Only transmits cookie over HTTPS (prevents sniffing)
  sameSite: 'lax',            // Mitigates CSRF. 'strict' is safer but may break cross-site navigation
  maxAge: 24 * 60 * 60 * 1000 // Sets an explicit expiration (e.g., 24 hours)
});
```

* **SameSite=Lax:** Cookies are withheld on cross-site subrequests (such as images or frames), but sent when a user navigates to the origin site.
* **SameSite=Strict:** Cookies are never sent on cross-site requests (even on links). Excellent for high-security areas (like banking dashboard navigation) but can impact user experience.

---

## 3. Common JWT Pitfalls & Solutions

### ❌ Pitfall 1: Weak or Hardcoded Secret Keys
Using a simple string like `"secret"` or checking it directly into version control allows attackers to forge valid tokens easily.
* **✅ Solution:** Store high-entropy secrets in environmental files (`.env`) and generate them using cryptographical utilities:
  ```bash
  node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
  ```

### ❌ Pitfall 2: Storing Sensitive Data in JWT Payload
JWTs are encoded using Base64, **not encrypted**. Anyone can decode the payload string without the secret key.
* **✅ Solution:** Only store non-sensitive identifiers (e.g., user ID, roles) in the payload. Never store passwords, phone numbers, or credit card details.

### ❌ Pitfall 3: Indefinite Token Expirations
Issuing JWTs without an expiration time means if a token is ever compromised, the attacker has permanent access.
* **✅ Solution:** Set a reasonable token expiry (e.g., 15 minutes to 24 hours) depending on safety requirements. For long sessions, combine short-lived JWTs with secure **Refresh Tokens** stored in separate database tables.

### ❌ Pitfall 4: Trusting the Header `alg: "none"`
Historically, some JWT libraries trusted the token's algorithm header. Attackers could set `alg: "none"` and strip the signature, and the server would accept the token as valid.
* **✅ Solution:** Ensure your backend library verifies the signing algorithm explicitly (e.g., forcing `HS256` or `RS256`) and keep dependencies updated.

---

## 4. Secure Password Storage (Bcrypt)

Never store passwords in plain text. Always use a strong, slow hashing algorithm like **bcrypt** or **Argon2id**.

* **Why Bcrypt?** Bcrypt is a CPU-intensive algorithm designed to be slow. This makes brute-force attacks on leaked databases exponentially harder.
* **Salts:** Bcrypt automatically generates a unique random salt for each password before hashing it. This prevents precomputed rainbow-table dictionary attacks and ensures identical passwords result in completely different hashes.
* **Work Factor (Salt Rounds):** We use **12 salt rounds** (work factor). This balances CPU cost on the server with computational difficulty for the attacker. Below 10 rounds is too weak; above 14 rounds is too slow for standard server response times.
