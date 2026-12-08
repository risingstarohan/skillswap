import { Link } from 'react-router-dom';
import logoImg from '../assets/logo.png';

export default function Logo({ to = '/', light = false, className = '', showText = true, imgClassName = 'h-9 w-9' }) {
  return (
    <Link to={to} className={`flex items-center gap-2.5 ${className}`}>
      <img
        src={logoImg}
        alt="SkillSwap Logo"
        className={`object-contain rounded-xl shadow-sm ${imgClassName}`}
      />
      {showText && (
        <span className={`text-xl font-bold tracking-tight ${light ? 'text-white' : 'text-navy-900'}`}>
          SkillSwap
        </span>
      )}
    </Link>
  );
}
