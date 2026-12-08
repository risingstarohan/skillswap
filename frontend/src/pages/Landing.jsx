import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Code2, Palette, Quote, Search, Star, UserPlus, Repeat, GraduationCap } from 'lucide-react';
import Navbar from '../components/Navbar';
import Logo from '../components/Logo';
import Avatar from '../components/Avatar';
import { CountUp } from '../components/StatCard';
import StarRating from '../components/StarRating';
import Reveal from '../animations/Reveal';
import PageTransition from '../animations/PageTransition';
import { staggerContainer, fadeSlideDown, fadeSlideUp, float } from '../animations/variants';
import useReduce from '../hooks/useReduce';

const POPULAR = ['Java', 'Python', 'React', 'Web Development', 'Data Science', 'Machine Learning', 'UI/UX Design', 'C++', 'Spring Boot', 'Public Speaking'];
const STEPS = [
  { icon: UserPlus, title: 'Create your profile', text: 'List the skills you can teach and the ones you want to learn.' },
  { icon: Search, title: 'Find your match', text: 'We pair you with students whose skills complement yours.' },
  { icon: Repeat, title: 'Exchange skills', text: 'Send a request, schedule a session and swap knowledge, no money needed.' },
  { icon: GraduationCap, title: 'Review and grow', text: 'Rate your partner, build your reputation and keep learning.' },
];
const STATS = [{ v: 5000, s: '+', l: 'Active Students' }, { v: 10000, s: '+', l: 'Skill Exchanges' }, { v: 95, s: '%', l: 'Success Rate' }, { v: 4.8, d: 1, l: 'Avg. Rating' }];
const TESTIMONIALS = [
  { name: 'Priya Sharma', role: 'B.Tech CSE, 2nd Year', text: 'I taught React and learned Java in return. Best study partner I have found on campus.' },
  { name: 'Amit Verma', role: 'B.Tech IT, 3rd Year', text: 'The match percentage made it so easy to find the right person. Sessions were well organised.' },
  { name: 'Sneha Iyer', role: 'B.Des, 2nd Year', text: 'I swapped UI/UX lessons for Python basics. It felt like a real community, not a course.' },
];

const word = { hidden: fadeSlideDown.hidden, visible: fadeSlideDown.visible };

function HeroVisual() {
  const ref = useRef(null);
  const reduce = useReduce();
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, reduce ? 0 : -60]);
  const y2 = useTransform(scrollY, [0, 500], [0, reduce ? 0 : -110]);
  const y3 = useTransform(scrollY, [0, 500], [0, reduce ? 0 : -30]);
  const yBase = useTransform(scrollY, [0, 500], [0, reduce ? 0 : 40]);
  return (
    <motion.div ref={ref} initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="relative mx-auto h-[360px] w-full max-w-lg sm:h-[420px]">
      <motion.div style={{ y: yBase }} className="absolute inset-0">
        <svg viewBox="0 0 480 420" className="h-full w-full" role="img" aria-label="Students exchanging skills">
          <defs>
            <linearGradient id="blob" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c7d2fe" /><stop offset="1" stopColor="#ddd6fe" /></linearGradient>
            <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4F46E5" /><stop offset="1" stopColor="#7C3AED" /></linearGradient>
          </defs>
          <path d="M70 120C90 40 230 10 330 50s150 110 110 210-120 150-230 140S40 260 70 120Z" fill="url(#blob)" />
          {/* laptop */}
          <rect x="150" y="250" width="180" height="108" rx="10" fill="#1e293b" />
          <rect x="160" y="259" width="160" height="90" rx="6" fill="url(#screen)" />
          <path d="M130 362h220l-14 14H144Z" fill="#94a3b8" />
          <g fill="#fff" opacity=".9"><rect x="176" y="276" width="70" height="7" rx="3" /><rect x="176" y="291" width="110" height="7" rx="3" opacity=".7" /><rect x="176" y="306" width="90" height="7" rx="3" opacity=".7" /></g>
          {/* people */}
          {[{ x: 120, c: '#f59e0b', b: '#4F46E5' }, { x: 240, c: '#fbbf24', b: '#0ea5e9' }, { x: 360, c: '#f472b6', b: '#7C3AED' }].map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy="150" r="30" fill="#fcd9b6" />
              <path d={`M${p.x - 32} 140a32 32 0 0 1 64 0c-12-14-52-14-64 0Z`} fill="#1e293b" />
              <circle cx={p.x - 10} cy="152" r="2.5" fill="#1e293b" /><circle cx={p.x + 10} cy="152" r="2.5" fill="#1e293b" />
              <path d={`M${p.x - 7} 163q7 6 14 0`} stroke="#b45309" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d={`M${p.x - 42} 240c0-40 20-56 42-56s42 16 42 56Z`} fill={p.b} />
              <circle cx={p.x} cy="150" r="0" fill={p.c} />
            </g>
          ))}
        </svg>
      </motion.div>
      <FloatCard style={{ y: y1 }} className="left-0 top-6" icon={<Code2 size={16} />} label="React" tone="from-sky-500 to-indigo-500" delay={0} />
      <FloatCard style={{ y: y2 }} className="right-0 top-0" icon={<span className="text-sm font-bold">Py</span>} label="Python" tone="from-amber-400 to-orange-500" delay={0.8} />
      <FloatCard style={{ y: y3 }} className="bottom-10 right-2" icon={<Palette size={16} />} label="Design" tone="from-fuchsia-500 to-violet-500" delay={1.6} />
    </motion.div>
  );
}

function FloatCard({ icon, label, tone, className, style, delay }) {
  const reduce = useReduce();
  return (
    <motion.div style={style} className={`absolute ${className}`}>
      <motion.div
        animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay }}
        className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-lift"
      >
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br text-white ${tone}`}>{icon}</span>
        <span className="text-sm font-semibold text-navy-900">{label}</span>
      </motion.div>
    </motion.div>
  );
}

export default function Landing() {
  return (
    <PageTransition>
      <div className="bg-white">
        <Navbar />

        <section id="home" className="relative overflow-hidden bg-gradient-to-b from-brand-light/70 to-white">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
            <motion.div variants={staggerContainer(0.12, 0.1)} initial="hidden" animate="visible">
              <motion.span variants={fadeSlideDown} className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand shadow-card">Learn · Teach · Grow</motion.span>
              <h1 className="mt-5 text-4xl font-extrabold leading-tight text-navy-900 sm:text-5xl lg:text-6xl">
                <motion.span variants={word} className="block">Exchange Skills.</motion.span>
                <motion.span variants={fadeSlideUp} className="block bg-gradient-to-r from-brand to-accent bg-clip-text text-transparent">Build Your Future.</motion.span>
              </h1>
              <motion.p variants={fadeSlideUp} className="mt-5 max-w-lg text-lg text-slate-600">Connect with fellow students, share what you know, learn what you need. No money, just skills.</motion.p>
              <motion.div variants={fadeSlideUp} className="mt-8 flex flex-wrap gap-3">
                <Link to="/register" className="btn-primary !px-6 !py-3 shadow-lift">Get Started <ArrowRight size={16} /></Link>
                <a href="#skills" className="btn-outline !px-6 !py-3">Explore Skills</a>
              </motion.div>
            </motion.div>
            <HeroVisual />
          </div>
        </section>

        <section id="stats" className="border-y border-slate-100 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <Reveal key={s.l} direction={i % 2 ? 'down' : 'up'} delay={i * 0.08} className="text-center">
                <p className="text-3xl font-extrabold text-brand sm:text-4xl"><CountUp value={s.v} decimals={s.d || 0} suffix={s.s || ''} duration={1.6} /></p>
                <p className="mt-1 text-sm text-slate-500">{s.l}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="skills" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <Reveal direction="down" className="mb-8 flex items-end justify-between">
            <div><h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">Popular Skills</h2><p className="mt-1 text-slate-500">What students are swapping right now.</p></div>
            <Link to="/register" className="hidden text-sm font-semibold text-brand sm:block">View all →</Link>
          </Reveal>
          <div className="flex flex-wrap gap-3">
            {POPULAR.map((s, i) => (
              <Reveal key={s} direction={i % 2 ? 'up' : 'down'} delay={i * 0.05}>
                <motion.span whileHover={{ y: -3, scale: 1.04 }} className="inline-flex cursor-default items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-card">
                  <span className="h-2 w-2 rounded-full bg-gradient-to-br from-brand to-accent" />{s}
                </motion.span>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="how" className="bg-slate-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal direction="down" className="mb-10 text-center"><h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">How It Works</h2><p className="mt-1 text-slate-500">Four simple steps from sign up to skill swap.</p></Reveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <Reveal key={s.title} direction={i < 2 ? 'right' : 'left'} delay={i * 0.08}>
                  <div className="card h-full p-6 transition-shadow hover:shadow-lift">
                    <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-accent text-white"><s.icon size={22} /></span>
                    <p className="text-xs font-bold text-brand">STEP {i + 1}</p>
                    <h3 className="mt-1 font-semibold text-navy-900">{s.title}</h3>
                    <p className="mt-2 text-sm text-slate-500">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
          <Reveal direction="right">
            <div className="relative rounded-xl2 bg-gradient-to-br from-navy-900 to-accent p-8 text-white">
              <p className="text-sm font-semibold text-indigo-200">Match example</p>
              <div className="mt-4 flex items-center justify-between gap-4">
                <div className="text-center"><Avatar name="Rohan Chaudhary" size={56} className="mx-auto ring-2 ring-white/40" /><p className="mt-2 text-sm">Teaches Java</p></div>
                <motion.div animate={{ rotate: [0, 180, 360] }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} className="rounded-full bg-white/15 p-3"><Repeat /></motion.div>
                <div className="text-center"><Avatar name="Priya Sharma" size={56} className="mx-auto ring-2 ring-white/40" /><p className="mt-2 text-sm">Teaches React</p></div>
              </div>
              <p className="mt-6 text-center text-3xl font-extrabold">100% match</p>
            </div>
          </Reveal>
          <Reveal direction="left">
            <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">Learning is better when it is mutual</h2>
            <p className="mt-3 text-slate-600">SkillSwap pairs students in both directions: you teach what you know and learn what you need from the same person. Matches are ranked by how well your skills complement each other.</p>
            <ul className="mt-5 space-y-2 text-sm text-slate-600">
              {['Reciprocal skill matching', 'Schedule online or in-person sessions', 'Verified reviews build trust'].map((t) => <li key={t} className="flex items-center gap-2"><Star size={14} className="text-brand" />{t}</li>)}
            </ul>
          </Reveal>
        </section>

        <section className="bg-slate-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal direction="down" className="mb-10 text-center"><h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">Loved by Students</h2></Reveal>
            <div className="grid gap-5 md:grid-cols-3">
              {TESTIMONIALS.map((t, i) => (
                <Reveal key={t.name} direction={['right', 'up', 'left'][i]} delay={i * 0.1}>
                  <figure className="card h-full p-6">
                    <Quote className="mb-3 text-brand/40" />
                    <blockquote className="text-sm text-slate-600">{t.text}</blockquote>
                    <div className="mt-4"><StarRating value={5} size={14} /></div>
                    <figcaption className="mt-4 flex items-center gap-3"><Avatar name={t.name} size={40} /><div><p className="text-sm font-semibold text-navy-900">{t.name}</p><p className="text-xs text-slate-500">{t.role}</p></div></figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <Reveal direction="up">
            <div className="rounded-xl2 bg-gradient-to-r from-brand to-accent p-10 text-center text-white shadow-lift">
              <h2 className="text-2xl font-bold sm:text-3xl">Ready to swap your first skill?</h2>
              <p className="mt-2 text-indigo-100">Join thousands of students building their future together.</p>
              <Link to="/register" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-brand hover:bg-indigo-50">Get Started <ArrowRight size={16} /></Link>
            </div>
          </Reveal>
        </section>

        <footer className="bg-navy-900 py-10 text-slate-400">
          <Reveal direction="up">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
              <Logo light />
              <nav className="flex gap-6 text-sm"><a href="#how" className="hover:text-white">How It Works</a><a href="#skills" className="hover:text-white">Skills</a><Link to="/login" className="hover:text-white">Login</Link></nav>
              <p className="text-xs">&copy; {new Date().getFullYear()} SkillSwap. Learn. Teach. Grow.</p>
            </div>
          </Reveal>
        </footer>
      </div>
    </PageTransition>
  );
}
