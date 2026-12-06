export function formatWhatsappLink(raw: string | null | undefined): string {
  if (!raw) return '#';
  const digits = raw.replace(/\D/g, '');
  return `https://wa.me/${digits}`;
}

export function formatInstagramLink(raw: string | null | undefined): string {
  if (!raw) return '#';
  const handle = raw.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '');
  return `https://instagram.com/${handle}`;
}

export function formatFacebookLink(raw: string | null | undefined): string {
  if (!raw) return '#';
  const handle = raw
    .replace(/^https?:\/\/(www\.)?facebook\.com\//, '')
    .replace(/\/$/, '');
  return `https://facebook.com/${handle}`;
}

export function formatDateBR(value: string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value + (value.length === 10 ? 'T12:00:00' : ''));
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTimeBR(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function timeAgoBR(value: string): string {
  const diff = Date.now() - new Date(value).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h`;
  const d = Math.floor(h / 24);
  return `${d} d`;
}

export function formatSeconds(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
