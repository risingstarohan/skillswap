import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import MatchCard from '../components/MatchCard';
import EmptyState from '../components/EmptyState';
import SendRequestModal from '../components/SendRequestModal';
import { SkeletonList } from '../components/LoadingSkeleton';
import AnimatedTabs from '../animations/AnimatedTabs';
import Reveal from '../animations/Reveal';
import useFetch from '../hooks/useFetch';
import * as matchesService from '../services/matches';

export default function SkillMatches() {
  const { data, loading } = useFetch(() => matchesService.list(), []);
  const [tab, setTab] = useState('all');
  const [target, setTarget] = useState(null);
  const all = data || [];
  const high = all.filter((m) => m.matchPercentage >= 80);
  const shown = tab === 'all' ? all : high;

  const panel = loading ? <SkeletonList count={3} /> : shown.length === 0 ? (
    <EmptyState icon={Sparkles} title={tab === 'all' ? 'No matches yet' : 'No high matches yet'} text="Add skills you can teach and want to learn to find reciprocal partners." action={<Link to="/my-skills" className="btn-primary">Manage My Skills</Link>} />
  ) : (
    <div className="space-y-4"><AnimatePresence mode="popLayout">{shown.map((m, i) => <MatchCard key={m.student.id} match={m} index={i} onSend={setTarget} />)}</AnimatePresence></div>
  );

  return (
    <div>
      <PageHeader title="Skill Matches" subtitle="Find students with complementary skills." />
      <Reveal>
        <AnimatedTabs groupId="match-tabs" value={tab} onChange={setTab} tabs={[{ key: 'all', label: 'All Matches', count: all.length }, { key: 'high', label: 'High Match', count: high.length }]}>{panel}</AnimatedTabs>
      </Reveal>
      <SendRequestModal open={!!target} onClose={() => setTarget(null)} student={target?.student} match={target} />
    </div>
  );
}
