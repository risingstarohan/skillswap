# Google Authentication Implementation & Testing Guide

This document details the Google OAuth 2.0 implementation in **SkillSwap**, including architecture, API contracts, Postman requests, JUnit testing, and troubleshooting.

---

## 1. Architecture Overview

```mermaid
sequenceDiagram
    autonumber
    actor User as Student
    participant Browser as React Frontend (Port 5173)
    participant Google as Google Identity Services
    participant Backend as Spring Boot API (Port 8080)
    participant DB as MySQL Database

    User->>Browser: Clicks "Sign in with Google"
    Browser->>Google: Opens Google One Tap / Consent Popup
    Google-->>Browser: Returns verified Google ID Token (JWT)
    Browser->>Backend: POST /api/auth/google { "idToken": "..." }
    Backend->>Backend: Verifies Google signature, audience, issuer & exp
    Backend->>DB: Look up provider in user_auth_providers (sub)
    alt Account exists with Google sub
        Backend->>DB: Fetch existing student
    else Existing account with matching verified email
        Backend->>DB: Link Google sub into user_auth_providers
    else New student
        Backend->>DB: Create User + StudentProfile + UserAuthProvider
    end
    Backend->>Backend: Generate SkillSwap JWT (HS384)
    Backend-->>Browser: Returns { accessToken, user, profileCompleted }
    alt profileCompleted is false
        Browser->>User: Redirects to /profile/edit (Profile Setup)
    else profileCompleted is true
        Browser->>User: Redirects to /dashboard
    end
```

---

## 2. API Contract

### **POST /api/auth/google**
- **Public endpoint**: Allowed without existing JWT
- **Content-Type**: `application/json`

#### Request Body
```json
{
  "idToken": "<GOOGLE_ID_TOKEN>"
}
```

#### Successful Response (`200 OK`)
```json
{
  "token": "eyJhbGciOiJIUzM4NCJ9...",
  "accessToken": "eyJhbGciOiJIUzM4NCJ9...",
  "user": {
    "id": 13,
    "fullName": "Student Name",
    "name": "Student Name",
    "email": "student@gmail.com",
    "role": "STUDENT",
    "profilePicture": "https://lh3.googleusercontent.com/photo.jpg",
    "profileCompleted": false
  },
  "profileCompleted": false
}
```

#### Error Responses
- `400 Bad Request`:
  - `{"status": 400, "message": "Google ID token is required"}`
  - `{"status": 400, "message": "Google account email is not verified by Google"}`
- `401 Unauthorized`:
  - `{"status": 401, "message": "Google token has expired"}`
  - `{"status": 401, "message": "Invalid or unverified Google ID token"}`
- `403 Forbidden`:
  - `{"status": 403, "message": "Account suspended"}`

---

## 3. Database Schema: `user_auth_providers`

```sql
CREATE TABLE user_auth_providers (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id          BIGINT NOT NULL,
  provider         VARCHAR(50) NOT NULL,
  provider_user_id VARCHAR(150) NOT NULL,
  provider_email   VARCHAR(150),
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_provider_user_id UNIQUE (provider, provider_user_id),
  CONSTRAINT fk_auth_provider_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_auth_provider_user (user_id)
) ENGINE=InnoDB;
```

---

## 4. Postman Testing Guide

### Request 1: Google Login (Valid Token)
- **Method**: `POST`
- **URL**: `http://localhost:8080/api/auth/google`
- **Headers**:
  - `Content-Type`: `application/json`
- **Body (raw JSON)**:
  ```json
  {
    "idToken": "{{googleIdToken}}"
  }
  ```
- **Tests (Script in Postman)**:
  ```javascript
  pm.test("Status code is 200", function () {
      pm.response.to.have.status(200);
  });
  pm.test("Returns access token and user info", function () {
      var json = pm.response.json();
      pm.expect(json.accessToken).to.not.be.empty;
      pm.expect(json.user.email).to.not.be.empty;
      pm.expect(json.user.role).to.eql("STUDENT");
      pm.environment.set("skillswapToken", json.accessToken);
  });
  ```

### Request 2: Access Protected Endpoint with SkillSwap JWT
- **Method**: `GET`
- **URL**: `http://localhost:8080/api/auth/me`
- **Headers**:
  - `Authorization`: `Bearer {{skillswapToken}}`
- **Expected Status**: `200 OK`

### Request 3: Reject Missing ID Token
- **Method**: `POST`
- **URL**: `http://localhost:8080/api/auth/google`
- **Body (raw JSON)**:
  ```json
  {
    "idToken": ""
  }
  ```
- **Expected Status**: `400 Bad Request`

---

## 5. Google Cloud Console Configuration Checklist

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Open OAuth 2.0 Client ID: `199766159866-08ggofdc96hcu3er0s4249nusmn0o4vn.apps.googleusercontent.com`.
3. Under **Authorized JavaScript origins**:
   - Ensure `http://localhost:5173` is listed.
4. Under **Authorized redirect URIs**:
   - Add `http://localhost:5173` (GIS popup/One Tap uses JavaScript origin).
5. Ensure the OAuth consent screen publishing status is either:
   - **Testing**: Add your test Gmail accounts under **Test Users**.
   - **Production**: Publicly accessible to any Google account.
