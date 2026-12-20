const pad = (n) => String(n).padStart(2, '0');
const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function toDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** 头像文字：取姓名首字 */
export function initials(name) {
  const text = String(name || '').trim();
  return text ? Array.from(text)[0] : '?';
}

/** 完整时间：2026年12月26日 周六 14:00 */
export function formatFullDateTime(iso) {
  const d = toDate(iso);
  if (!d) return '';
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAYS[d.getDay()]} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 简短时间：12月26日 周六 14:00（跨年时带年份） */
export function formatShortDateTime(iso, { withWeekday = true } = {}) {
  const d = toDate(iso);
  if (!d) return '';
  const now = new Date();
  const year = d.getFullYear() !== now.getFullYear() ? `${d.getFullYear()}年` : '';
  const weekday = withWeekday ? ` ${WEEKDAYS[d.getDay()]}` : '';
  const time = d.getHours() === 0 && d.getMinutes() === 0 ? '' : ` ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return `${year}${d.getMonth() + 1}月${d.getDate()}日${weekday}${time}`;
}

/** 相对时间：刚刚 / 5 分钟前 / 3 小时前 / 2 天前 */
export function timeAgo(iso) {
  const d = toDate(iso);
  if (!d) return '';
  const diff = Date.now() - d.getTime();
  const future = diff < 0;
  const abs = Math.abs(diff);
  const suffix = future ? '后' : '前';
  if (abs < 60 * 1000) return '刚刚';
  if (abs < 60 * 60 * 1000) return `${Math.floor(abs / 60000)} 分钟${suffix}`;
  if (abs < 24 * 60 * 60 * 1000) return `${Math.floor(abs / 3600000)} 小时${suffix}`;
  if (abs < 30 * 24 * 60 * 60 * 1000) return `${Math.floor(abs / 86400000)} 天${suffix}`;
  return formatShortDateTime(iso, { withWeekday: false });
}

/** ISO 时间 → <input type="datetime-local"> 的本地值（YYYY-MM-DDTHH:mm） */
export function toLocalInput(iso) {
  const d = toDate(iso);
  if (!d) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** <input type="datetime-local"> 的本地值 → ISO 字符串（UTC）；空值返回 null */
export function fromLocalInput(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function truncate(text, max = 18) {
  const chars = Array.from(String(text || ''));
  return chars.length > max ? `${chars.slice(0, max).join('')}…` : chars.join('');
}
