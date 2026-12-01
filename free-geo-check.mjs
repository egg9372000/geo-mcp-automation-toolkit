#!/usr/bin/env node
// Free single-URL GEO & llms.txt quick checker (zero dependencies, Node 20+)
// For batch audits, 12-bot RFC 9309 matrix, JSON-LD, XML sitemaps, auto-generated llms.txt,
// and HTML/Markdown client reports: https://eggcellent20.gumroad.com/l/ftrhpj

const raw = process.argv[2];
if (!raw) {
    console.error('Usage: node free-geo-check.mjs <https://example.com>');
    process.exit(1);
}

const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
const { origin, hostname } = new URL(url);

const bots = ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'CCBot'];
const [robotsRes, llmsRes] = await Promise.all([
    fetch(`${origin}/robots.txt`).catch(() => null),
    fetch(`${origin}/llms.txt`).catch(() => null),
]);

const robotsTxt = robotsRes?.ok ? await robotsRes.text() : '';
const llmsCt = llmsRes?.headers?.get('content-type') || '';
const llmsTxt = llmsRes?.ok && !/text\/html/i.test(llmsCt) ? await llmsRes.text() : '';

console.log(`\nGEO Quick Check: ${hostname}`);
console.log(`- robots.txt: ${robotsRes?.ok ? 'Found' : 'Missing'}`);
console.log(`- /llms.txt : ${llmsTxt.trim() ? `Found (${llmsTxt.length} chars)` : 'Missing'}`);
for (const b of bots) {
    const blocked = new RegExp(`User-agent:\\s*${b}[\\s\\S]*?Disallow:\\s*/\\s*$`, 'im').test(robotsTxt);
    console.log(`  - ${b.padEnd(16)}: ${blocked ? 'BLOCKED' : 'Allowed'}`);
}
console.log('\nNeed batch audits, JSON-LD, auto-generated llms.txt & HTML Client Reports?');
console.log('Get the full kit: https://eggcellent20.gumroad.com/l/ftrhpj\n');
