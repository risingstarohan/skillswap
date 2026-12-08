package com.skillswap.config;

import com.skillswap.entity.*;
import com.skillswap.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Seeds demo data on first startup (app.seed.enabled=true and no users yet). */
@Component
public class DataSeeder implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final boolean enabled;
    private final PasswordEncoder encoder;
    private final UserRepository users;
    private final SkillRepository skills;
    private final StudentTeachSkillRepository teachRepo;
    private final StudentLearnSkillRepository learnRepo;
    private final ExchangeRequestRepository requests;
    private final SessionRepository sessions;
    private final ReviewRepository reviews;
    private final NotificationRepository notifications;
    private final ReportRepository reports;

    private final Map<String, Skill> skillByName = new HashMap<>();

    public DataSeeder(@Value("${app.seed.enabled:false}") boolean enabled, PasswordEncoder encoder, UserRepository users,
                      SkillRepository skills, StudentTeachSkillRepository teachRepo, StudentLearnSkillRepository learnRepo,
                      ExchangeRequestRepository requests, SessionRepository sessions, ReviewRepository reviews,
                      NotificationRepository notifications, ReportRepository reports) {
        this.enabled = enabled;
        this.encoder = encoder;
        this.users = users;
        this.skills = skills;
        this.teachRepo = teachRepo;
        this.learnRepo = learnRepo;
        this.requests = requests;
        this.sessions = sessions;
        this.reviews = reviews;
        this.notifications = notifications;
        this.reports = reports;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled || users.count() > 0) return;
        seedSkills();

        User admin = new User();
        admin.setFullName("SkillSwap Admin");
        admin.setEmail("admin@skillswap.com");
        admin.setPasswordHash(encoder.encode("Admin@123"));
        admin.setRole(Role.ADMIN);
        users.save(admin);

        String college = "ABES Engineering College, Ghaziabad";
        User rohan = student("Rohan Chaudhary", "rohan@example.com", college, "Computer Science (AI & ML)", 3,
                "Third-year CS student who loves building full-stack apps with Spring Boot. Happy to pair on Java and DSA.",
                "Weekdays 6-9 PM", "Ghaziabad, UP");
        User priya = student("Priya Sharma", "priya@example.com", college, "Information Technology", 3,
                "Frontend enthusiast, React and Tailwind. Looking to get stronger at Java backend work.",
                "Evenings and weekends", "Noida, UP");
        User amit = student("Amit Verma", "amit@example.com", college, "Computer Science", 4,
                "Final-year student working on data projects and placement prep. Python and pandas are my thing.",
                "Weekends", "Ghaziabad, UP");
        User sneha = student("Sneha Gupta", "sneha@example.com", college, "Computer Science & Design", 2,
                "UI/UX designer in the making. Figma, wireframes and poster design.",
                "Weekdays after 4 PM", "Delhi");
        User rahul = student("Rahul Singh", "rahul@example.com", college, "Electronics & Communication", 3,
                "Competitive programmer in C++ and a regular on the debating society stage.",
                "Mon/Wed/Fri evenings", "Ghaziabad, UP");
        User kavya = student("Kavya Nair", "kavya@example.com", college, "Computer Science (AI & ML)", 2,
                "Curious about machine learning, also tutor beginner Spanish.",
                "Weekends and late evenings", "Greater Noida, UP");

        teach(rohan, "Java", SkillLevel.ADVANCED); teach(rohan, "Python", SkillLevel.INTERMEDIATE);
        learn(rohan, "React", Priority.HIGH); learn(rohan, "Data Science", Priority.MEDIUM);

        teach(priya, "React", SkillLevel.ADVANCED); teach(priya, "UI/UX Design", SkillLevel.INTERMEDIATE);
        learn(priya, "Java", Priority.HIGH); learn(priya, "Machine Learning", Priority.MEDIUM); learn(priya, "Graphic Design", Priority.LOW);

        teach(amit, "Python", SkillLevel.ADVANCED); teach(amit, "Data Science", SkillLevel.INTERMEDIATE);
        learn(amit, "Java", Priority.MEDIUM); learn(amit, "Public Speaking", Priority.HIGH);

        teach(sneha, "UI/UX Design", SkillLevel.ADVANCED); teach(sneha, "Graphic Design", SkillLevel.ADVANCED);
        learn(sneha, "React", Priority.HIGH); learn(sneha, "Digital Marketing", Priority.LOW);

        teach(rahul, "C++", SkillLevel.ADVANCED); teach(rahul, "Public Speaking", SkillLevel.INTERMEDIATE);
        learn(rahul, "Python", Priority.HIGH); learn(rahul, "Web Development", Priority.MEDIUM);

        teach(kavya, "Machine Learning", SkillLevel.INTERMEDIATE); teach(kavya, "Spanish", SkillLevel.BEGINNER);
        learn(kavya, "Python", Priority.HIGH); learn(kavya, "UI/UX Design", Priority.MEDIUM);

        // ---- exchange requests ----
        ExchangeRequest r1 = request(rohan, priya, "Java", "React", "Let's swap! I can walk you through Spring Boot, you help me with React.", RequestStatus.ACCEPTED);
        ExchangeRequest r2 = request(amit, rohan, "Data Science", "Java", "Hi Rohan, I can teach you pandas basics in return for Java help.", RequestStatus.PENDING);
        ExchangeRequest r3 = request(sneha, priya, "Graphic Design", "React", "Would love React lessons in exchange for poster and branding tips.", RequestStatus.COMPLETED);
        ExchangeRequest r4 = request(rohan, kavya, "Python", "Machine Learning", "Can we do Python for ML basics?", RequestStatus.REJECTED);
        ExchangeRequest r5 = request(rahul, rohan, "C++", "Python", "I can help with C++ DSA if you teach me Python.", RequestStatus.PENDING);
        ExchangeRequest r6 = request(kavya, sneha, "Spanish", "UI/UX Design", "Spanish basics for Figma tips?", RequestStatus.CANCELLED);
        ExchangeRequest r7 = request(priya, amit, "React", "Python", "React crash course for Python automation tips.", RequestStatus.ACCEPTED);

        // ---- sessions ----
        LocalDateTime now = LocalDateTime.now().withMinute(0).withSecond(0).withNano(0);
        session(r1, rohan, "Spring Boot REST basics", now.plusDays(2).withHour(18), 60, SessionMode.ONLINE, "https://meet.google.com/abc-defg-hij", SessionStatus.UPCOMING);
        session(r1, priya, "React hooks deep dive", now.plusDays(4).withHour(19), 90, SessionMode.ONLINE, "https://meet.google.com/klm-nopq-rst", SessionStatus.PROPOSED);
        LearningSession done1 = session(r1, rohan, "Java OOP refresher", now.minusDays(3).withHour(18), 60, SessionMode.OFFLINE, null, SessionStatus.COMPLETED);
        LearningSession done2 = session(r3, sneha, "Branding basics for your portfolio", now.minusDays(10).withHour(17), 60, SessionMode.ONLINE, "https://meet.google.com/uvw-xyza-bcd", SessionStatus.COMPLETED);
        session(r7, priya, "React crash course", now.plusDays(6).withHour(17), 60, SessionMode.OFFLINE, null, SessionStatus.CANCELLED);

        // ---- reviews (aggregates recomputed below) ----
        review(done1, rohan, priya, 5, "Rohan explained Java OOP so clearly. Great teacher!");
        review(done1, priya, rohan, 4, "Fun session, picked up React fast. Needs a bit more practice time.");
        review(done2, sneha, priya, 5, "Priya made React components click for me.");
        recomputeRatings(List.of(rohan, priya, sneha));
        rohan.getProfile().setCompletedExchanges(0);
        sneha.getProfile().setCompletedExchanges(1);
        priya.getProfile().setCompletedExchanges(1); // r3 completed

        // ---- notifications ----
        notif(rohan, NotificationType.REQUEST, "New exchange request", "Amit Verma wants to learn Java from you.", false);
        notif(rohan, NotificationType.REQUEST, "New exchange request", "Rahul Singh wants to learn Python from you.", false);
        notif(rohan, NotificationType.SESSION, "Session scheduled", "Priya Sharma accepted your session 'Spring Boot REST basics'.", false);
        notif(rohan, NotificationType.REVIEW, "New review received", "Priya Sharma rated you 4/5.", true);
        notif(rohan, NotificationType.REQUEST, "Request rejected", "Kavya Nair declined your exchange request.", true);
        notif(priya, NotificationType.SESSION, "Session proposed", "You proposed 'React hooks deep dive' to Rohan Chaudhary.", false);
        notif(priya, NotificationType.REVIEW, "New review received", "Rohan Chaudhary rated you 5/5.", false);
        notif(priya, NotificationType.REVIEW, "New review received", "Sneha Gupta rated you 5/5.", true);
        notif(priya, NotificationType.REQUEST, "Request accepted", "Amit Verma accepted your exchange request.", true);
        notif(amit, NotificationType.REQUEST, "Request accepted", "You accepted Priya Sharma's exchange request.", true);
        notif(amit, NotificationType.SYSTEM, "Welcome to SkillSwap", "Add the skills you teach and want to learn to get matched.", false);
        notif(sneha, NotificationType.REQUEST, "Exchange completed", "Priya Sharma marked your skill exchange as completed.", true);
        notif(sneha, NotificationType.SYSTEM, "Welcome to SkillSwap", "Add the skills you teach and want to learn to get matched.", false);
        notif(rahul, NotificationType.SYSTEM, "Welcome to SkillSwap", "Add the skills you teach and want to learn to get matched.", false);
        notif(kavya, NotificationType.REQUEST, "Request cancelled", "You cancelled your request to Sneha Gupta.", true);
        notif(kavya, NotificationType.SYSTEM, "Welcome to SkillSwap", "Add the skills you teach and want to learn to get matched.", false);

        // ---- reports ----
        report(rahul, kavya, null, ReportType.REPORT, "Did not show up for the agreed study session.", ReportStatus.OPEN, null);
        report(sneha, null, done2, ReportType.DISPUTE, "Session ended 20 minutes earlier than scheduled.", ReportStatus.RESOLVED, "Discussed with both parties; resolved.");

        log.info("Seeded demo data: 14 skills, 1 admin, 6 students");
    }

    private void seedSkills() {
        Object[][] rows = {
                {"Java", "Programming", "Core Java, OOP, Spring Boot", "coffee"},
                {"Python", "Programming", "Scripting, automation, data", "code"},
                {"React", "Programming", "Component-based UIs", "atom"},
                {"Web Development", "Programming", "HTML, CSS, JavaScript", "globe"},
                {"C++", "Programming", "DSA and competitive programming", "terminal"},
                {"Node.js", "Programming", "Server-side JavaScript", "server"},
                {"UI/UX Design", "Design", "Figma, wireframes, prototyping", "pen-tool"},
                {"Graphic Design", "Design", "Posters, branding, Photoshop", "image"},
                {"Data Science", "Data Science", "Pandas, visualization, statistics", "bar-chart"},
                {"Machine Learning", "Data Science", "Models, scikit-learn, TensorFlow", "brain"},
                {"Digital Marketing", "Marketing", "SEO, social media, ads", "megaphone"},
                {"Public Speaking", "Business", "Presentations and communication", "mic"},
                {"Spanish", "Language", "Beginner to intermediate Spanish", "languages"},
                {"Excel", "Business", "Formulas, pivot tables, dashboards", "table"}};
        for (Object[] r : rows) {
            Skill s = new Skill();
            s.setName((String) r[0]);
            s.setCategory((String) r[1]);
            s.setDescription((String) r[2]);
            s.setIcon((String) r[3]);
            skillByName.put(s.getName(), skills.save(s));
        }
    }

    private User student(String name, String email, String college, String dept, int year, String bio, String availability, String location) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(encoder.encode("Password@123"));
        u.setRole(Role.STUDENT);
        StudentProfile p = new StudentProfile();
        p.setUser(u);
        p.setCollege(college);
        p.setDepartment(dept);
        p.setYearOfStudy(year);
        p.setBio(bio);
        p.setAvailability(availability);
        p.setLocation(location);
        u.setProfile(p);
        return users.save(u);
    }

    private void teach(User u, String skill, SkillLevel level) {
        StudentTeachSkill t = new StudentTeachSkill();
        t.setStudent(u);
        t.setSkill(skillByName.get(skill));
        t.setLevel(level);
        teachRepo.save(t);
    }

    private void learn(User u, String skill, Priority priority) {
        StudentLearnSkill l = new StudentLearnSkill();
        l.setStudent(u);
        l.setSkill(skillByName.get(skill));
        l.setPriority(priority);
        learnRepo.save(l);
    }

    private ExchangeRequest request(User sender, User receiver, String offered, String wanted, String msg, RequestStatus status) {
        ExchangeRequest r = new ExchangeRequest();
        r.setSender(sender);
        r.setReceiver(receiver);
        r.setOfferedSkill(skillByName.get(offered));
        r.setWantedSkill(skillByName.get(wanted));
        r.setMessage(msg);
        r.setStatus(status);
        return requests.save(r);
    }

    private LearningSession session(ExchangeRequest r, User proposer, String title, LocalDateTime start, int minutes,
                                    SessionMode mode, String link, SessionStatus status) {
        LearningSession s = new LearningSession();
        s.setExchangeRequest(r);
        s.setProposedBy(proposer);
        s.setTitle(title);
        s.setScheduledStart(start);
        s.setScheduledEnd(start.plusMinutes(minutes));
        s.setMode(mode);
        if (mode == SessionMode.ONLINE) {
            String roomId = "skillswap-demo-" + java.util.UUID.randomUUID().toString().substring(0, 8);
            s.setMeetingRoomId(roomId);
            s.setMeetingLink(link != null ? link : "https://meet.jit.si/" + roomId);
        } else {
            s.setMeetingLink(link);
        }
        s.setStatus(status);
        return sessions.save(s);
    }

    private void review(LearningSession s, User reviewer, User reviewee, int rating, String comment) {
        Review r = new Review();
        r.setSession(s);
        r.setReviewer(reviewer);
        r.setReviewee(reviewee);
        r.setRating(rating);
        r.setComment(comment);
        reviews.save(r);
    }

    private void recomputeRatings(List<User> list) {
        reviews.flush();
        for (User u : list) {
            Double avg = reviews.averageRatingFor(u.getId());
            StudentProfile p = u.getProfile();
            p.setAverageRating(avg == null ? BigDecimal.ZERO.setScale(2) : BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
            p.setReviewCount((int) reviews.countByRevieweeId(u.getId()));
        }
    }

    private void notif(User u, NotificationType type, String title, String msg, boolean read) {
        Notification n = new Notification();
        n.setUser(u);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(msg);
        n.setReadFlag(read);
        notifications.save(n);
    }

    private void report(User reporter, User reported, LearningSession session, ReportType type, String reason, ReportStatus status, String note) {
        Report r = new Report();
        r.setReporter(reporter);
        r.setReported(reported);
        r.setSession(session);
        r.setType(type);
        r.setReason(reason);
        r.setStatus(status);
        r.setAdminNote(note);
        reports.save(r);
    }
}
