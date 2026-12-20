import { ICONS } from './icons.js';

export default function Icon({ name, style }) {
  return (
    <svg className="i" viewBox="0 0 24 24" style={style} aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICONS[name] || '' }} />
  );
}
