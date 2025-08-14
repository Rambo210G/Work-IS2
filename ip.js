import crypto from 'crypto';


// Anonymize IPv4 by zeroing the last octet; IPv6 by zeroing last 64 bits (truncate)
export function anonymizeIp(ip) {
if (!ip) return 'unknown';
// Strip IPv6 prefix if present (e.g., ::ffff:127.0.0.1)
const v4Match = ip.match(/(?:\d{1,3}\.){3}\d{1,3}$/);
if (v4Match) {
const parts = v4Match[0].split('.');
parts[3] = '0';
return parts.join('.');
}
// Simple IPv6 anonymization: zero last half
const idx = ip.indexOf('%'); // drop scope id
const clean = (idx !== -1 ? ip.slice(0, idx) : ip).toLowerCase();
return clean.replace(/:[^:]*:[^:]*:[^:]*:[^:]*$/, '::');
}


export function hashIp(anonymized) {
const salt = process.env.IP_SALT || '';
return crypto.createHash('sha256').update(anonymized + salt).digest('hex');
}