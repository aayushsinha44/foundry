const role = /\b(engineer|developer|programmer|architect)\b/i;
const area =
  /\b(software|back[- ]?end|front[- ]?end|full[- ]?stack|web|mobile|ios|android|platform|infrastructure|devops|devsecops|reliability|cloud|data|machine learning|ml|ai|security|embedded|firmware|blockchain|smart contracts?|product engineer|python|java|javascript|typescript|golang|go|rust|ruby|rails|react|node(\.?js)?|php|kotlin|swift|scala|elixir)\b|c\+\+|\.net\b/i;
const whole = /\b(swe|sde|sdet|sre|member of technical staff)\b/i;
const other = /\b(sales|pre-?sales|solutions?|support|customer|field|data ?cent(er|re)|mechanical|electrical|civil|recruiter)\b/i;

/** Whether a title is a software engineer's. */
export const isSoftware = (title: string) => (whole.test(title) || (role.test(title) && area.test(title))) && !other.test(title);

/** For sites that only have a line of text about the place. */
export const saysRemote = (text: string) =>
  /\b(remote|anywhere|work from home|distributed)\b/i.test(text) && !/\b(hybrid|(not|non)[- ]remote)\b/i.test(text);
