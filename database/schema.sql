-- SkillSwap database schema (MySQL 8+)
-- Run in MySQL Workbench:  SOURCE database/schema.sql;

CREATE DATABASE IF NOT EXISTS skillswap CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE skillswap;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS reports, notifications, reviews, sessions, exchange_requests,
  student_learn_skills, student_teach_skills, skills, student_profiles, user_auth_providers, users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. users: login identity + role
CREATE TABLE users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,              -- BCrypt hash, never plain text
  role          ENUM('STUDENT','ADMIN') NOT NULL DEFAULT 'STUDENT',
  status        ENUM('ACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_email UNIQUE (email)
) ENGINE=InnoDB;

-- 2. student_profiles: 1-to-1 with users
CREATE TABLE student_profiles (
  id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id             BIGINT NOT NULL,
  college             VARCHAR(150),
  department          VARCHAR(100),
  year_of_study       TINYINT,
  bio                 TEXT,
  profile_picture_url VARCHAR(255),
  location            VARCHAR(100),
  availability        VARCHAR(100),
  average_rating      DECIMAL(3,2) NOT NULL DEFAULT 0.00,
  review_count        INT NOT NULL DEFAULT 0,
  completed_exchanges INT NOT NULL DEFAULT 0,
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_profile_user UNIQUE (user_id),
  CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 2b. user_auth_providers: federated OAuth identity (Google, etc.)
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

-- 3. skills: catalogue
CREATE TABLE skills (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  category    VARCHAR(50) NOT NULL,                 -- Programming, Design, Business, Marketing, Language, Data Science
  description VARCHAR(255),
  icon        VARCHAR(50),
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_skill_name UNIQUE (name),
  INDEX idx_skill_category (category)
) ENGINE=InnoDB;

-- 4. student_teach_skills: skills a student can teach
CREATE TABLE student_teach_skills (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT NOT NULL,                       -- references users.id
  skill_id   BIGINT NOT NULL,
  level      ENUM('BEGINNER','INTERMEDIATE','ADVANCED') NOT NULL DEFAULT 'INTERMEDIATE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_teach UNIQUE (student_id, skill_id),
  CONSTRAINT fk_teach_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_teach_skill   FOREIGN KEY (skill_id)   REFERENCES skills(id) ON DELETE CASCADE,
  INDEX idx_teach_skill (skill_id)
) ENGINE=InnoDB;

-- 5. student_learn_skills: skills a student wants to learn
CREATE TABLE student_learn_skills (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT NOT NULL,
  skill_id   BIGINT NOT NULL,
  priority   ENUM('LOW','MEDIUM','HIGH') NOT NULL DEFAULT 'MEDIUM',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_learn UNIQUE (student_id, skill_id),
  CONSTRAINT fk_learn_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_learn_skill   FOREIGN KEY (skill_id)   REFERENCES skills(id) ON DELETE CASCADE,
  INDEX idx_learn_skill (skill_id)
) ENGINE=InnoDB;

-- 6. exchange_requests: sender offers skill X, wants skill Y from receiver
CREATE TABLE exchange_requests (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  sender_id        BIGINT NOT NULL,
  receiver_id      BIGINT NOT NULL,
  offered_skill_id BIGINT NOT NULL,                 -- sender teaches
  wanted_skill_id  BIGINT NOT NULL,                 -- sender wants to learn
  message          VARCHAR(500),
  status           ENUM('PENDING','ACCEPTED','REJECTED','CANCELLED','COMPLETED') NOT NULL DEFAULT 'PENDING',
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_req_sender   FOREIGN KEY (sender_id)        REFERENCES users(id)  ON DELETE CASCADE,
  CONSTRAINT fk_req_receiver FOREIGN KEY (receiver_id)      REFERENCES users(id)  ON DELETE CASCADE,
  CONSTRAINT fk_req_offered  FOREIGN KEY (offered_skill_id) REFERENCES skills(id),
  CONSTRAINT fk_req_wanted   FOREIGN KEY (wanted_skill_id)  REFERENCES skills(id),
  CONSTRAINT chk_req_not_self CHECK (sender_id <> receiver_id),
  INDEX idx_req_sender (sender_id, status),
  INDEX idx_req_receiver (receiver_id, status),
  -- duplicate prevention is enforced in service layer (same pair + skills + PENDING)
  INDEX idx_req_pair (sender_id, receiver_id, offered_skill_id, wanted_skill_id, status)
) ENGINE=InnoDB;

-- 7. sessions: learning sessions under an accepted exchange
CREATE TABLE sessions (
  id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
  exchange_request_id BIGINT NOT NULL,
  proposed_by         BIGINT NOT NULL,
  title               VARCHAR(150) NOT NULL,
  scheduled_start     DATETIME NOT NULL,
  scheduled_end       DATETIME NOT NULL,
  mode                ENUM('ONLINE','OFFLINE') NOT NULL DEFAULT 'ONLINE',
  meeting_link        VARCHAR(255),
  status              ENUM('PROPOSED','UPCOMING','COMPLETED','CANCELLED') NOT NULL DEFAULT 'PROPOSED',
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sess_request  FOREIGN KEY (exchange_request_id) REFERENCES exchange_requests(id) ON DELETE CASCADE,
  CONSTRAINT fk_sess_proposer FOREIGN KEY (proposed_by)         REFERENCES users(id),
  CONSTRAINT chk_sess_time CHECK (scheduled_end > scheduled_start),
  INDEX idx_sess_status_start (status, scheduled_start)
) ENGINE=InnoDB;

-- 8. reviews: one review per reviewer per session
CREATE TABLE reviews (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  session_id  BIGINT NOT NULL,
  reviewer_id BIGINT NOT NULL,
  reviewee_id BIGINT NOT NULL,
  rating      TINYINT NOT NULL,
  comment     VARCHAR(1000),
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_review_once UNIQUE (session_id, reviewer_id),
  CONSTRAINT fk_rev_session  FOREIGN KEY (session_id)  REFERENCES sessions(id) ON DELETE CASCADE,
  CONSTRAINT fk_rev_reviewer FOREIGN KEY (reviewer_id) REFERENCES users(id),
  CONSTRAINT fk_rev_reviewee FOREIGN KEY (reviewee_id) REFERENCES users(id),
  CONSTRAINT chk_rating CHECK (rating BETWEEN 1 AND 5),
  INDEX idx_rev_reviewee (reviewee_id)
) ENGINE=InnoDB;

-- 9. notifications
CREATE TABLE notifications (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id    BIGINT NOT NULL,
  type       ENUM('REQUEST','SESSION','REVIEW','SYSTEM') NOT NULL,
  title      VARCHAR(150) NOT NULL,
  message    VARCHAR(500),
  is_read    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notif_user_read (user_id, is_read, created_at)
) ENGINE=InnoDB;

-- 10. reports: user reports + disputes handled by admin
CREATE TABLE reports (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  reporter_id BIGINT NOT NULL,
  reported_id BIGINT,
  session_id  BIGINT,
  type        ENUM('REPORT','DISPUTE') NOT NULL DEFAULT 'REPORT',
  reason      VARCHAR(500) NOT NULL,
  status      ENUM('OPEN','IN_REVIEW','RESOLVED','DISMISSED') NOT NULL DEFAULT 'OPEN',
  admin_note  VARCHAR(500),
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_rep_reporter FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_rep_reported FOREIGN KEY (reported_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_rep_session  FOREIGN KEY (session_id)  REFERENCES sessions(id) ON DELETE SET NULL,
  INDEX idx_rep_status (status)
) ENGINE=InnoDB;

-- ===================== SAMPLE DATA =====================
-- NOTE: the password hash below is a placeholder. Real users are created
-- through POST /api/auth/register (BCrypt). An admin seeder is added in Phase 2.

INSERT INTO skills (name, category, description, icon) VALUES
('Java','Programming','Core Java, OOP, Spring Boot','coffee'),
('Python','Programming','Scripting, automation, data','code'),
('React','Programming','Component-based UIs','atom'),
('Web Development','Programming','HTML, CSS, JavaScript','globe'),
('C++','Programming','DSA and competitive programming','terminal'),
('Node.js','Programming','Server-side JavaScript','server'),
('UI/UX Design','Design','Figma, wireframes, prototyping','pen-tool'),
('Graphic Design','Design','Posters, branding, Photoshop','image'),
('Data Science','Data Science','Pandas, visualization, statistics','bar-chart'),
('Machine Learning','Data Science','Models, scikit-learn, TensorFlow','brain'),
('Digital Marketing','Marketing','SEO, social media, ads','megaphone'),
('Public Speaking','Business','Presentations and communication','mic'),
('Spanish','Language','Beginner to intermediate Spanish','languages'),
('Excel','Business','Formulas, pivot tables, dashboards','table');
