package com.skillswap;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillswap.entity.Role;
import com.skillswap.entity.User;
import com.skillswap.repository.UserRepository;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class SkillSwapIntegrationTest {
        @Autowired
        MockMvc mvc;
        @Autowired
        ObjectMapper om;
        @Autowired
        UserRepository users;
        @Autowired
        PasswordEncoder encoder;

        static String aliceToken, bobToken, adminToken;
        static long aliceId, bobId, javaId, reactId, aliceTeachLinkId, requestId, sessionId;

        private JsonNode json(MvcResult r) throws Exception {
                return om.readTree(r.getResponse().getContentAsString());
        }

        private MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder b, String token) {
                return b.header("Authorization", "Bearer " + token).contentType(MediaType.APPLICATION_JSON);
        }

        private String body(Object... kv) throws Exception {
                Map<String, Object> m = new java.util.LinkedHashMap<>();
                for (int i = 0; i < kv.length; i += 2)
                        m.put((String) kv[i], kv[i + 1]);
                return om.writeValueAsString(m);
        }

        private JsonNode register(String name, String email) throws Exception {
                return json(mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                                .content(body("fullName", name, "email", email, "password", "Password@123", "college",
                                                "ABES", "yearOfStudy", 3)))
                                .andExpect(status().isCreated()).andExpect(jsonPath("$.token").isNotEmpty())
                                .andReturn());
        }

        @Test
        @Order(1)
        void registerAndLogin() throws Exception {
                JsonNode a = register("Alice Test", "alice@test.com");
                aliceToken = a.get("token").asText();
                aliceId = a.get("user").get("id").asLong();
                JsonNode b = register("Bob Test", "bob@test.com");
                bobToken = b.get("token").asText();
                bobId = b.get("user").get("id").asLong();

                mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                                .content(body("email", "alice@test.com", "password", "Password@123")))
                                .andExpect(status().isOk()).andExpect(jsonPath("$.user.role").value("STUDENT"));
                mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                                .content(body("email", "alice@test.com", "password", "wrong-pass")))
                                .andExpect(status().isUnauthorized());
                mvc.perform(auth(get("/api/auth/me"), aliceToken)).andExpect(status().isOk())
                                .andExpect(jsonPath("$.email").value("alice@test.com"));

                User admin = new User();
                admin.setFullName("Admin");
                admin.setEmail("admin@test.com");
                admin.setPasswordHash(encoder.encode("Admin@123"));
                admin.setRole(Role.ADMIN);
                users.save(admin);
                adminToken = json(mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                                .content(body("email", "admin@test.com", "password", "Admin@123")))
                                .andExpect(status().isOk()).andReturn()).get("token").asText();
        }

        @Test
        @Order(2)
        void duplicateEmailIs409() throws Exception {
                mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                                .content(body("fullName", "Alice Two", "email", "ALICE@test.com", "password",
                                                "Password@123")))
                                .andExpect(status().isConflict()).andExpect(jsonPath("$.status").value(409));
        }

        @Test
        @Order(3)
        void validationReturnsFieldErrors() throws Exception {
                mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                                .content(body("fullName", "X", "email", "bad", "password", "short")))
                                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.email").exists());
        }

        @Test
        @Order(4)
        void securityRules() throws Exception {
                mvc.perform(get("/api/students")).andExpect(status().isUnauthorized());
                mvc.perform(auth(get("/api/admin/dashboard"), aliceToken)).andExpect(status().isForbidden());
        }

        @Test
        @Order(5)
        void skillsAndMySkills() throws Exception {
                MvcResult res = mvc
                                .perform(auth(post("/api/skills"), aliceToken)
                                                .content(body("name", "Java", "category", "Programming")))
                                .andExpect(status().isCreated()).andReturn();
                javaId = json(res).get("id").asLong();
                reactId = json(mvc
                                .perform(auth(post("/api/skills"), aliceToken)
                                                .content(body("name", "React", "category", "Programming")))
                                .andExpect(status().isCreated()).andReturn()).get("id").asLong();
                mvc.perform(auth(post("/api/skills"), aliceToken)
                                .content(body("name", "java", "category", "Programming")))
                                .andExpect(status().isConflict());
                mvc.perform(auth(get("/api/skills/categories"), aliceToken)).andExpect(status().isOk())
                                .andExpect(jsonPath("$", hasItem("Programming")));

                // Alice teaches Java, wants React. Bob teaches React, wants Java.
                MvcResult t = mvc
                                .perform(auth(post("/api/my-skills/teach"), aliceToken)
                                                .content(body("skillId", javaId, "level", "ADVANCED")))
                                .andExpect(status().isCreated()).andExpect(jsonPath("$.level").value("ADVANCED"))
                                .andReturn();
                aliceTeachLinkId = json(t).get("id").asLong();
                mvc.perform(auth(post("/api/my-skills/teach"), aliceToken)
                                .content(body("skillId", javaId, "level", "BEGINNER")))
                                .andExpect(status().isConflict());
                mvc.perform(auth(post("/api/my-skills/learn"), aliceToken)
                                .content(body("skillId", reactId, "priority", "HIGH")))
                                .andExpect(status().isCreated()).andExpect(jsonPath("$.priority").value("HIGH"));
                mvc.perform(auth(post("/api/my-skills/teach"), bobToken)
                                .content(body("skillId", reactId, "level", "INTERMEDIATE")))
                                .andExpect(status().isCreated());
                mvc.perform(auth(post("/api/my-skills/learn"), bobToken)
                                .content(body("skillId", javaId, "priority", "MEDIUM")))
                                .andExpect(status().isCreated());

                mvc.perform(auth(put("/api/my-skills/teach/" + aliceTeachLinkId), aliceToken)
                                .content(body("level", "INTERMEDIATE")))
                                .andExpect(status().isOk()).andExpect(jsonPath("$.level").value("INTERMEDIATE"));
                mvc.perform(auth(get("/api/my-skills"), aliceToken)).andExpect(jsonPath("$.teach", hasSize(1)))
                                .andExpect(jsonPath("$.learn", hasSize(1)));
        }

        @Test
        @Order(6)
        void reciprocalMatch() throws Exception {
                mvc.perform(auth(get("/api/matches"), aliceToken)).andExpect(status().isOk())
                                .andExpect(jsonPath("$", hasSize(1)))
                                .andExpect(jsonPath("$[0].student.id").value((int) bobId))
                                .andExpect(jsonPath("$[0].matchPercentage").value(100))
                                .andExpect(jsonPath("$[0].canLearnFromThem[0].name").value("React"))
                                .andExpect(jsonPath("$[0].canTeachThem[0].name").value("Java"));
        }

        @Test
        @Order(7)
        void requestFlow() throws Exception {
                String req = body("receiverId", bobId, "offeredSkillId", javaId, "wantedSkillId", reactId, "message",
                                "Swap?");
                requestId = json(mvc.perform(auth(post("/api/exchange-requests"), aliceToken).content(req))
                                .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("PENDING"))
                                .andReturn()).get("id").asLong();
                mvc.perform(auth(post("/api/exchange-requests"), aliceToken).content(req))
                                .andExpect(status().isConflict());
                mvc.perform(auth(post("/api/exchange-requests"), aliceToken).content(
                                body("receiverId", aliceId, "offeredSkillId", javaId, "wantedSkillId", reactId)))
                                .andExpect(status().isBadRequest());
                mvc.perform(auth(get("/api/exchange-requests/received"), bobToken))
                                .andExpect(jsonPath("$", hasSize(1)));
                mvc.perform(auth(get("/api/exchange-requests/sent"), aliceToken))
                                .andExpect(jsonPath("$[0].receiver.fullName").value("Bob Test"));
                mvc.perform(auth(put("/api/exchange-requests/" + requestId + "/accept"), aliceToken))
                                .andExpect(status().isForbidden());
                mvc.perform(auth(put("/api/exchange-requests/" + requestId + "/accept"), bobToken))
                                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ACCEPTED"));
        }

        @Test
        @Order(8)
        void sessionFlow() throws Exception {
                DateTimeFormatter f = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");
                LocalDateTime start = LocalDateTime.now().plusDays(2).withNano(0);
                String sb = body("exchangeRequestId", requestId, "title", "Java vs React", "scheduledStart",
                                start.format(f),
                                "scheduledEnd", start.plusHours(1).format(f), "mode", "ONLINE", "meetingLink",
                                "https://meet.example.com/x");
                sessionId = json(mvc.perform(auth(post("/api/sessions"), aliceToken).content(sb))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.status").value("PROPOSED"))
                                .andExpect(jsonPath("$.partner.fullName").value("Bob Test"))
                                .andReturn()).get("id").asLong();
                mvc.perform(auth(put("/api/sessions/" + sessionId + "/accept"), aliceToken))
                                .andExpect(status().isForbidden());
                mvc.perform(auth(put("/api/sessions/" + sessionId + "/accept"), bobToken)).andExpect(status().isOk())
                                .andExpect(jsonPath("$.status").value("UPCOMING"));
                mvc.perform(auth(get("/api/sessions?status=UPCOMING"), aliceToken))
                                .andExpect(jsonPath("$", hasSize(1)));
                mvc.perform(auth(put("/api/sessions/" + sessionId + "/complete"), aliceToken))
                                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("COMPLETED"))
                                .andExpect(jsonPath("$.canReview").value(true));
        }

        @Test
        @Order(9)
        void reviewFlow() throws Exception {
                mvc.perform(auth(post("/api/reviews"), aliceToken)
                                .content(body("sessionId", sessionId, "rating", 5, "comment", "Great")))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.reviewee.id").value((int) bobId));
                mvc.perform(auth(post("/api/reviews"), aliceToken).content(body("sessionId", sessionId, "rating", 4)))
                                .andExpect(status().isConflict());
                mvc.perform(auth(post("/api/reviews"), bobToken).content(body("sessionId", sessionId, "rating", 4)))
                                .andExpect(status().isCreated());
                mvc.perform(auth(get("/api/reviews/student/" + bobId + "/summary"), aliceToken))
                                .andExpect(jsonPath("$.average").value(5.0)).andExpect(jsonPath("$.count").value(1))
                                .andExpect(jsonPath("$.distribution.5").value(1));
                mvc.perform(auth(get("/api/students/" + aliceId), bobToken))
                                .andExpect(jsonPath("$.averageRating").value(4.0))
                                .andExpect(jsonPath("$.reviewCount").value(1));
                mvc.perform(auth(get("/api/reviews/given"), aliceToken)).andExpect(jsonPath("$", hasSize(1)));
                mvc.perform(auth(put("/api/exchange-requests/" + requestId + "/complete"), aliceToken))
                                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("COMPLETED"));
                mvc.perform(auth(get("/api/students/" + bobId), aliceToken))
                                .andExpect(jsonPath("$.completedExchanges").value(1));
        }

        @Test
        @Order(10)
        void notifications() throws Exception {
                mvc.perform(auth(get("/api/notifications/unread-count"), bobToken)).andExpect(status().isOk())
                                .andExpect(jsonPath("$.count", greaterThan(0)));
                long id = json(mvc.perform(auth(get("/api/notifications"), bobToken)).andExpect(status().isOk())
                                .andReturn()).get(0).get("id").asLong();
                mvc.perform(auth(put("/api/notifications/" + id + "/read"), bobToken))
                                .andExpect(jsonPath("$.read").value(true));
                mvc.perform(auth(put("/api/notifications/read-all"), bobToken)).andExpect(status().isOk())
                                .andExpect(jsonPath("$.updated").isNumber());
                mvc.perform(auth(get("/api/notifications/unread-count"), bobToken))
                                .andExpect(jsonPath("$.count").value(0));
                mvc.perform(auth(get("/api/dashboard"), bobToken)).andExpect(status().isOk())
                                .andExpect(jsonPath("$.totalSkills").value(2));
        }

        @Test
        @Order(11)
        void reportsAndAdmin() throws Exception {
                mvc.perform(auth(post("/api/reports"), aliceToken)
                                .content(body("reportedId", bobId, "type", "REPORT", "reason", "Spam")))
                                .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("OPEN"));
                mvc.perform(auth(get("/api/admin/dashboard"), adminToken)).andExpect(status().isOk())
                                .andExpect(jsonPath("$.totalStudents").value(2))
                                .andExpect(jsonPath("$.openReports").value(1));
                mvc.perform(auth(get("/api/admin/users"), adminToken)).andExpect(jsonPath("$", hasSize(3)));
                mvc.perform(auth(get("/api/admin/requests"), adminToken)).andExpect(jsonPath("$", hasSize(1)));
                mvc.perform(auth(get("/api/admin/sessions"), adminToken)).andExpect(jsonPath("$", hasSize(1)));
                long rid = json(mvc.perform(auth(get("/api/admin/reports"), adminToken)).andReturn()).get(0).get("id")
                                .asLong();
                mvc.perform(auth(put("/api/admin/reports/" + rid), adminToken)
                                .content(body("status", "RESOLVED", "adminNote", "ok")))
                                .andExpect(jsonPath("$.status").value("RESOLVED"));
                mvc.perform(auth(put("/api/admin/users/" + bobId + "/status"), adminToken)
                                .content(body("status", "SUSPENDED")))
                                .andExpect(jsonPath("$.status").value("SUSPENDED"));
                mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                                .content(body("email", "bob@test.com", "password", "Password@123")))
                                .andExpect(status().isForbidden());
        }

        @Test
        @Order(12)
        void googleAuthFlow() throws Exception {
                // 1. Invalid or missing token is rejected
                mvc.perform(post("/api/auth/google").contentType(MediaType.APPLICATION_JSON)
                                .content(body("idToken", "")))
                                .andExpect(status().isBadRequest());

                // 2. Expired token is rejected
                String expiredToken = mockGoogleToken("google-sub-exp", "exp@gmail.com", true, "Expired User",
                                "https://pic.jpg", -3600);
                mvc.perform(post("/api/auth/google").contentType(MediaType.APPLICATION_JSON)
                                .content(body("idToken", expiredToken)))
                                .andExpect(status().isUnauthorized());

                // 3. New student registers via Google
                String charlieToken = mockGoogleToken("google-sub-charlie", "charlie@google.com", true,
                                "Charlie Google", "https://example.com/pic.jpg", 3600);
                MvcResult res = mvc.perform(post("/api/auth/google").contentType(MediaType.APPLICATION_JSON)
                                .content(body("idToken", charlieToken)))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                                .andExpect(jsonPath("$.token").isNotEmpty())
                                .andExpect(jsonPath("$.user.email").value("charlie@google.com"))
                                .andExpect(jsonPath("$.user.fullName").value("Charlie Google"))
                                .andExpect(jsonPath("$.user.role").value("STUDENT"))
                                .andExpect(jsonPath("$.user.profileCompleted").value(false))
                                .andExpect(jsonPath("$.profileCompleted").value(false))
                                .andReturn();
                String charlieJwt = json(res).get("accessToken").asText();
                long charlieId = json(res).get("user").get("id").asLong();

                mvc.perform(auth(get("/api/auth/me"), charlieJwt))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.fullName").value("Charlie Google"));

                // 4. Same Google user signs in again -> logs in existing student
                mvc.perform(post("/api/auth/google").contentType(MediaType.APPLICATION_JSON)
                                .content(body("idToken", charlieToken)))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.user.id").value(charlieId))
                                .andExpect(jsonPath("$.user.email").value("charlie@google.com"));

                // 5. Account linking: Alice (alice@test.com) exists with password. Sign in with
                // Google with same verified email.
                String aliceGoogleToken = mockGoogleToken("google-sub-alice", "alice@test.com", true, "Alice Test",
                                "https://lh3.googleusercontent.com/alice.jpg", 3600);
                mvc.perform(post("/api/auth/google").contentType(MediaType.APPLICATION_JSON)
                                .content(body("idToken", aliceGoogleToken)))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.user.id").value(aliceId))
                                .andExpect(jsonPath("$.user.email").value("alice@test.com"));

                // 6. Account linking rejected if email_verified is false
                String unverifiedToken = mockGoogleToken("google-sub-fake", "someone@test.com", false, "Someone", "",
                                3600);
                mvc.perform(post("/api/auth/google").contentType(MediaType.APPLICATION_JSON)
                                .content(body("idToken", unverifiedToken)))
                                .andExpect(status().isBadRequest());

                // 7. Suspended user (Bob) cannot login with Google
                String bobGoogleToken = mockGoogleToken("google-sub-bob", "bob@test.com", true, "Bob Test", "", 3600);
                mvc.perform(post("/api/auth/google").contentType(MediaType.APPLICATION_JSON)
                                .content(body("idToken", bobGoogleToken)))
                                .andExpect(status().isForbidden());
        }

        @Test
        @Order(13)
        void mobileOtpFlow() throws Exception {
                // 1. Send OTP
                MvcResult sendRes = mvc.perform(post("/api/auth/otp/send").contentType(MediaType.APPLICATION_JSON)
                                .content(body("phone", "9876543210")))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.otp").isNotEmpty())
                                .andReturn();
                String otp = json(sendRes).get("otp").asText();

                // 2. Verify with wrong OTP fails
                mvc.perform(post("/api/auth/otp/verify").contentType(MediaType.APPLICATION_JSON)
                                .content(body("phone", "9876543210", "otp", "000000")))
                                .andExpect(status().isBadRequest());

                // 3. Register new student via OTP
                MvcResult regRes = mvc.perform(post("/api/auth/otp/verify").contentType(MediaType.APPLICATION_JSON)
                                .content(body("phone", "9876543210", "otp", otp, "fullName", "David Mobile", "college",
                                                "ABES")))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.token").isNotEmpty())
                                .andExpect(jsonPath("$.user.fullName").value("David Mobile"))
                                .andExpect(jsonPath("$.user.role").value("STUDENT"))
                                .andReturn();
                String davidToken = json(regRes).get("token").asText();

                mvc.perform(auth(get("/api/auth/me"), davidToken))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.fullName").value("David Mobile"));

                // 4. Send OTP again to same phone and login
                sendRes = mvc.perform(post("/api/auth/otp/send").contentType(MediaType.APPLICATION_JSON)
                                .content(body("phone", "9876543210")))
                                .andExpect(status().isOk())
                                .andReturn();
                otp = json(sendRes).get("otp").asText();

                mvc.perform(post("/api/auth/otp/verify").contentType(MediaType.APPLICATION_JSON)
                                .content(body("phone", "9876543210", "otp", otp)))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.token").isNotEmpty())
                                .andExpect(jsonPath("$.user.fullName").value("David Mobile"));
        }

        @Test
        @Order(14)
        void avatarUploadFlow() throws Exception {
                org.springframework.mock.web.MockMultipartFile file = new org.springframework.mock.web.MockMultipartFile(
                                "file", "avatar.png", "image/png", "fake-image-bytes".getBytes());

                mvc.perform(multipart("/api/students/" + aliceId + "/avatar")
                                .file(file)
                                .header("Authorization", "Bearer " + aliceToken))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.profilePictureUrl",
                                                startsWith("/uploads/avatars/avatar_" + aliceId)));
        }

        private String mockGoogleToken(String sub, String email, boolean emailVerified, String name, String picture,
                        long expOffsetSec) {
                String header = Base64.getUrlEncoder().withoutPadding()
                                .encodeToString("{\"alg\":\"RS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
                long exp = (System.currentTimeMillis() / 1000) + expOffsetSec;
                String payloadJson = String.format(
                                "{\"sub\":\"%s\",\"email\":\"%s\",\"email_verified\":%b,\"name\":\"%s\",\"picture\":\"%s\",\"exp\":%d,\"aud\":\"199766159866-08ggofdc96hcu3er0s4249nusmn0o4vn.apps.googleusercontent.com\"}",
                                sub, email, emailVerified, name, picture, exp);
                String payload = Base64.getUrlEncoder().withoutPadding()
                                .encodeToString(payloadJson.getBytes(StandardCharsets.UTF_8));
                return header + "." + payload + ".mockSignature";
        }

        @Test
        @Order(15)
        void msg91OtpFlow() throws Exception {
                // 1. Get config
                mvc.perform(get("/api/auth/otp/msg91/config"))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.widgetId").value("366b41655154313436343037"));

                // 2. Verify with empty token rejected
                mvc.perform(post("/api/auth/otp/msg91/verify").contentType(MediaType.APPLICATION_JSON)
                                .content(body("accessToken", "")))
                                .andExpect(status().isBadRequest());

                // 3. Verify with mock token creates/logins student
                mvc.perform(post("/api/auth/otp/msg91/verify").contentType(MediaType.APPLICATION_JSON)
                                .content(body("accessToken", "mock-msg91-token:9876543219", "fullName", "MSG91 Student")))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                                .andExpect(jsonPath("$.user.fullName").value("MSG91 Student"))
                                .andExpect(jsonPath("$.user.role").value("STUDENT"));
        }

        @Test
        @Order(16)
        void liveVideoSessionFlow() throws Exception {
                // 1. Create two active students for the live video exchange
                MvcResult hostRes = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                                .content(body("fullName", "Host Student", "email", "host@campus.edu", "password", "Secret123!")))
                                .andExpect(status().isCreated())
                                .andReturn();
                String hostToken = json(hostRes).get("token").asText();

                MvcResult partRes = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                                .content(body("fullName", "Partner Student", "email", "partner@campus.edu", "password", "Secret123!")))
                                .andExpect(status().isCreated())
                                .andReturn();
                String partnerToken = json(partRes).get("token").asText();
                long partnerId = json(partRes).get("user").get("id").asLong();

                MvcResult outRes = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                                .content(body("fullName", "Outsider Student", "email", "outsider@campus.edu", "password", "Secret123!")))
                                .andExpect(status().isCreated())
                                .andReturn();
                String outsiderToken = json(outRes).get("token").asText();

                // 2. Host creates exchange request to Partner, and Partner accepts it
                String req = body("receiverId", partnerId, "offeredSkillId", javaId, "wantedSkillId", reactId, "message", "Live Swap Session");
                MvcResult reqRes = mvc.perform(auth(post("/api/exchange-requests"), hostToken).content(req))
                                .andExpect(status().isCreated())
                                .andReturn();
                long liveReqId = json(reqRes).get("id").asLong();
                mvc.perform(auth(put("/api/exchange-requests/" + liveReqId + "/accept"), partnerToken))
                                .andExpect(status().isOk());

                // 3. Host schedules a live video session with Partner
                LocalDateTime start = LocalDateTime.now().plusDays(2).withMinute(0).withSecond(0).withNano(0);
                DateTimeFormatter f = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");
                String scheduleBody = body("exchangeRequestId", liveReqId, "title", "Live Spring & React Video Session",
                                "scheduledStart", start.format(f), "scheduledEnd", start.plusHours(1).format(f),
                                "mode", "ONLINE", "description", "Interactive Jitsi live coding session");

                MvcResult createRes = mvc.perform(auth(post("/api/sessions"), hostToken).content(scheduleBody))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.status").value("PROPOSED"))
                                .andExpect(jsonPath("$.meetingRoomId", startsWith("skillswap-room-")))
                                .andExpect(jsonPath("$.meetingLink", containsString("meet.jit.si")))
                                .andExpect(jsonPath("$.description").value("Interactive Jitsi live coding session"))
                                .andReturn();
                long liveSessionId = json(createRes).get("id").asLong();

                // 4. Outsider gets 403 Forbidden attempting to view session details
                mvc.perform(auth(get("/api/sessions/" + liveSessionId), outsiderToken))
                                .andExpect(status().isForbidden());

                // 5. Outsider gets 403 Forbidden attempting to join session
                mvc.perform(auth(post("/api/sessions/" + liveSessionId + "/join"), outsiderToken))
                                .andExpect(status().isForbidden());

                // 6. Partner accepts the session -> UPCOMING
                mvc.perform(auth(put("/api/sessions/" + liveSessionId + "/accept"), partnerToken))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.status").value("UPCOMING"));

                // 7. Host starts the session -> status becomes LIVE
                mvc.perform(auth(post("/api/sessions/" + liveSessionId + "/start"), hostToken))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.status").value("LIVE"))
                                .andExpect(jsonPath("$.startedAt").isNotEmpty())
                                .andExpect(jsonPath("$.isHost").value(true));

                // 8. Host joins the meeting -> gets room details and MODERATOR role
                mvc.perform(auth(post("/api/sessions/" + liveSessionId + "/join"), hostToken))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.sessionId").value(liveSessionId))
                                .andExpect(jsonPath("$.domain").value("meet.jit.si"))
                                .andExpect(jsonPath("$.roomName", startsWith("skillswap-room-")))
                                .andExpect(jsonPath("$.role").value("MODERATOR"))
                                .andExpect(jsonPath("$.isHost").value(true))
                                .andExpect(jsonPath("$.displayName").value("Host Student"))
                                .andExpect(jsonPath("$.status").value("LIVE"));

                // 9. Partner joins the meeting -> gets room details and PARTICIPANT role
                mvc.perform(auth(post("/api/sessions/" + liveSessionId + "/join"), partnerToken))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.sessionId").value(liveSessionId))
                                .andExpect(jsonPath("$.domain").value("meet.jit.si"))
                                .andExpect(jsonPath("$.roomName", startsWith("skillswap-room-")))
                                .andExpect(jsonPath("$.role").value("PARTICIPANT"))
                                .andExpect(jsonPath("$.isHost").value(false))
                                .andExpect(jsonPath("$.displayName").value("Partner Student"));

                // 10. Outsider still gets 403 Forbidden attempting to start
                mvc.perform(auth(post("/api/sessions/" + liveSessionId + "/start"), outsiderToken))
                                .andExpect(status().isForbidden());

                // 11. Host completes the session -> COMPLETED
                mvc.perform(auth(post("/api/sessions/" + liveSessionId + "/complete"), hostToken))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.status").value("COMPLETED"))
                                .andExpect(jsonPath("$.completedAt").isNotEmpty());

                // 12. Attempting to join a completed session returns 409 Conflict
                mvc.perform(auth(post("/api/sessions/" + liveSessionId + "/join"), partnerToken))
                                .andExpect(status().isConflict());
        }

        @Test
        @Order(17)
        void studentsWithSkillFlow() throws Exception {
                // Java skill is taught by Alice
                mvc.perform(auth(get("/api/skills/" + javaId + "/students"), aliceToken))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$", not(empty())))
                                .andExpect(jsonPath("$[0].fullName").value("Alice Test"));
        }
}
