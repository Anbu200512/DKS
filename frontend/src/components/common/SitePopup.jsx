import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import api from '../../services/api';
import { handleImgError } from '../../utils/image';

const SEEN_KEY = 'dks_popup_seen_at';

export default function SitePopup() {
  const [item, setItem] = useState(null);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    let timer;
    let mounted = true;
    if (location.pathname.startsWith('/admin')) return undefined;
    api.get('/engagement/popup').then(({ data }) => {
      const popup = data?.data?.item;
      if (!mounted || !popup?.image) return;
      const unit = popup.frequencyUnit === 'hours' ? 'hours' : 'days';
      const value = Math.max(0, Number(popup.frequencyValue ?? popup.frequencyDays ?? 1));
      const intervalMs = value * (unit === 'hours' ? 3600000 : 86400000);
      const seenAt = Number(localStorage.getItem(SEEN_KEY) || 0);
      if (intervalMs > 0 && seenAt && Date.now() - seenAt < intervalMs) return;
      const sessionKey = `dks_popup_session_${popup._id || 'default'}`;
      if (sessionStorage.getItem(sessionKey)) return;
      const delay = Math.min(120, Math.max(2, Number(popup.delaySeconds || 3))) * 1000;
      timer = setTimeout(() => {
        if (!mounted || sessionStorage.getItem(sessionKey)) return;
        sessionStorage.setItem(sessionKey, '1');
        setItem(popup);
        setOpen(true);
      }, delay);
    }).catch(() => {});
    return () => { mounted = false; clearTimeout(timer); };
  }, [location.pathname]);

  const close = () => {
    localStorage.setItem(SEEN_KEY, String(Date.now()));
    setOpen(false);
  };

  if (!open || !item) return null;
  const link = String(item.ctaLink || '').trim();
  const internal = link.startsWith('/');
  const img = <img src={item.image} alt="Special offer" className="block h-auto max-h-[calc(100dvh-1.5rem)] w-auto max-w-[calc(100vw-1.5rem)] rounded-2xl object-contain shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:max-w-[calc(100vw-3rem)]" onError={handleImgError} />;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-3 sm:p-6" onClick={close}>
      <div className="relative max-h-full max-w-full" onClick={(e) => e.stopPropagation()}>
        <button onClick={close} aria-label="Close popup" className="absolute right-2 top-2 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-ink shadow-lg hover:text-accent sm:right-3 sm:top-3"><X size={18} /></button>
        {link ? (internal ? <Link to={link} onClick={close} className="block">{img}</Link> : <a href={link} onClick={close} className="block" target="_blank" rel="noreferrer">{img}</a>) : img}
      </div>
    </div>
  );
}
