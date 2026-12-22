/**
 * Generate llms.txt and llms-full.txt from MDX content.
 *
 * llms.txt / llms-vi.txt: index of docs with titles and descriptions
 * llms-full.txt: full English markdown content with JSX components stripped
 * <locale>/<page>.md: one plain-markdown file per docs page, served next to the page URL
 *
 * Usage: node scripts/generate-llms.mjs
 */

import assert from 'assert/strict';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {DOCS_PLANS, formatDocsBankLimit} from '../src/data/plans.ts';
import {enReleases, viReleases} from '../src/data/releases.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_ROOT = path.join(ROOT, 'src/content');
const CONTENT_DIR = path.join(CONTENT_ROOT, 'en');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE_URL = 'https://docs.apipay.vn';

// Sidebar structure for grouping
const SIDEBAR_SECTIONS = [
  {
    title: 'Getting Started',
    items: [
      {file: 'index.mdx', label: 'Introduction'},
      {file: 'quickstart.mdx', label: 'Quick Start'},
      {file: 'onboarding.mdx', label: 'Onboarding'},
      {file: 'subscription.mdx', label: 'Subscription & Billing'},
    ],
  },
  {
    title: 'Banking & Payments',
    items: [
      {file: 'banking.mdx', label: 'Bank Accounts'},
      {file: 'sandbox.mdx', label: 'Sandbox & Live Test'},
      {file: 'dashboard.mdx', label: 'Dashboard Guide'},
      {file: 'connect-banks.mdx', label: 'Connect Banks'},
      {file: 'connect.mdx', label: 'ApiPay Connect'},
      {file: 'stores-staff.mdx', label: 'Stores and Staff'},
      {file: 'payment-speaker.mdx', label: 'Payment Speaker'},
      {file: 'commerce.mdx', label: 'Commerce'},
      {file: 'custom-domains.mdx', label: 'Custom Domains'},
      {file: 'passkeys.mdx', label: 'Passkeys'},
      {file: 'affiliates.mdx', label: 'Affiliates'},
    ],
  },
  {
    title: 'Integrations',
    items: [
      {file: 'integrations/webapp.mdx', label: 'Web App'},
      {file: 'integrations/woocommerce.mdx', label: 'WooCommerce'},
      {file: 'integrations/vibe-code.mdx', label: 'Vibe Code'},
      {file: 'integrations/mcp.mdx', label: 'MCP Server'},
      {file: 'integrations/whmcs.mdx', label: 'WHMCS'},
      {file: 'integrations/hostbill.mdx', label: 'HostBill'},
    ],
  },
  {
    title: 'AI Agent',
    items: [
      {file: 'ai-agent/index.mdx', label: 'AI Agent'},
      {file: 'ai-agent/skills.mdx', label: 'ApiPay Skills'},
    ],
  },
  {
    title: 'API Reference',
    items: [
      {file: 'api/authentication.mdx', label: 'Authentication'},
      {file: 'api/payment-requests.mdx', label: 'Payment Requests'},
      {file: 'api/commerce.mdx', label: 'Commerce'},
      {file: 'api/webhooks.mdx', label: 'Webhooks'},
      {file: 'api/banks.mdx', label: 'Banks'},
      {file: 'api/metrics.mdx', label: 'Metrics'},
      {file: 'api/account-lookup.mdx', label: 'Account Lookup'},
      {file: 'api/tax-lookup.mdx', label: 'Tax Code Lookup'},
    ],
  },
];

/**
 * Extract frontmatter from MDX content
 */
function extractFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};

  const frontmatter = {};
  const lines = match[1].split('\n');
  for (const line of lines) {
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const key = line.slice(0, colonIndex).trim();
      const value = line.slice(colonIndex + 1).trim().replace(/^["']|["']$/g, '');
      frontmatter[key] = value;
    }
  }
  return frontmatter;
}

const PLAN_HEADERS = {
  en: ['Quota Plan', 'Included Tx/mo', 'Bank accounts', 'Price/month'],
  vi: ['Gói hạn mức', 'Hạn mức GD/tháng', 'Tài khoản NH', 'Giá/tháng'],
};

const tagValue = (tag, name) => tag.match(new RegExp(`${name}[=:] ?"([^"]+)"`))[1];

function planTable(tag) {
  const locale = tagValue(tag, 'locale');
  const number = new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US');
  const rows = DOCS_PLANS.map((plan) => [
    plan.displayName,
    number.format(plan.includedTx),
    formatDocsBankLimit(plan, locale),
    `${number.format(plan.price)} VND`,
  ]);
  return [PLAN_HEADERS[locale], PLAN_HEADERS[locale].map(() => '---'), ...rows]
    .map((cells) => `| ${cells.join(' | ')} |`)
    .join('\n');
}

function releaseList(tag) {
  const releases = tagValue(tag, 'locale') === 'en' ? enReleases : viReleases;
  return releases
    .flatMap((release) => [
      `## v${release.version} (${release.date})`,
      ...['features', 'improvements', 'fixes']
        .filter((key) => release[key].length)
        .map((key) => `### ${tagValue(tag, key)}\n\n${release[key].map((item) => `- ${item}`).join('\n')}`),
    ])
    .join('\n\n');
}

// Components that draw their content from data, not from children.
const DATA_COMPONENTS = {PricingTabs: planTable, OnboardingPricingTable: planTable, ReleasesAccordion: releaseList};

function tagToMarkdown(tag, name) {
  if (!tag.endsWith('/>')) return '';
  assert(DATA_COMPONENTS[name], `Add ${name} to DATA_COMPONENTS, or its content is missing from the .md file`);
  return DATA_COMPONENTS[name](tag);
}

const CODE = /(```[\s\S]*?```|`[^`\n]+`)/;

/**
 * Turn MDX content into plain markdown: drop JSX tags, write out data components.
 * Code is left alone: `<Auth>` there is a placeholder.
 */
function stripJsx(content) {
  return content
    .replace(/^---\n[\s\S]*?\n---\n\n?/, '')
    .split(CODE)
    .map((part, i) =>
      i % 2 ? part : part.replace(/^import .* from .*$/gm, '').replace(/<\/?([A-Z][a-zA-Z]*|p)\b[^>]*>/g, tagToMarkdown)
    )
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

assert.equal(stripJsx('<Callout type="tip">Send `Bearer <Auth>`</Callout>'), 'Send `Bearer <Auth>`');

/**
 * Site path of a page: en + api/webhooks.mdx → en/api/webhooks, en + index.mdx → en
 */
function pagePath(locale, file) {
  return [locale, file.replace(/\.mdx$/, '').replace(/(^|\/)index$/, '')].filter(Boolean).join('/');
}

/**
 * Generate llms.txt content
 */
const LLMS_HEADERS = {
  en: `# ApiPay Documentation

> ApiPay is a Vietnamese bank-transfer payment gateway API. This documentation covers integration, API reference, and guides. Add .md to any page URL for plain markdown.

Building an integration? Start with "Test on your machine" in ${SITE_URL}/en/sandbox.md. It gives you test keys, a test bank and webhooks on localhost. The user only signs up and approves one login.

`,
  vi: `# Tài liệu ApiPay

> ApiPay là API cổng thanh toán qua chuyển khoản ngân hàng tại Việt Nam. Tài liệu gồm hướng dẫn tích hợp, API reference và hướng dẫn sử dụng. Thêm .md vào cuối địa chỉ trang để lấy markdown thuần.

Đang viết tích hợp? Bắt đầu với "Chạy thử trên máy của bạn" trong ${SITE_URL}/vi/sandbox.md để có khóa thử nghiệm, ngân hàng thử nghiệm và webhook về localhost. Người dùng chỉ cần đăng ký và duyệt đăng nhập một lần.

`,
};

function generateLlmsTxt(locale = 'en') {
  const contentDir = path.join(CONTENT_ROOT, locale);
  let output = LLMS_HEADERS[locale];

  for (const section of SIDEBAR_SECTIONS) {
    output += `## ${section.title}\n\n`;

    for (const item of section.items) {
      const filePath = path.join(contentDir, item.file);
      if (!fs.existsSync(filePath)) continue;

      const content = fs.readFileSync(filePath, 'utf-8');
      const frontmatter = extractFrontmatter(content);
      const description = frontmatter.description || '';
      const label = locale === 'en' ? item.label : frontmatter.title || item.label;

      // Hosted MCP (core mcp-docs.service.ts) parses these lines.
      output += `- [${label}](${SITE_URL}/${pagePath(locale, item.file)}.md)`;
      if (description) {
        output += `: ${description}`;
      }
      output += '\n';
    }
    output += '\n';
  }

  output += `## API Schema

- [OpenAPI](${SITE_URL}/openapi.json): Every endpoint, parameter and response as an OpenAPI file

`;

  return output;
}

/**
 * Generate llms-full.txt content
 */
function generateLlmsFullTxt() {
  let output = `# ApiPay Documentation (Full Content)

> ApiPay is a Vietnamese bank-transfer payment gateway API. This is the full documentation content for AI agents.

Building an integration? Start with "Test on your machine" on the Sandbox & Live Test page below. It gives you test keys, a test bank and webhooks on localhost. The user only signs up and approves one login.

`;

  for (const section of SIDEBAR_SECTIONS) {
    output += `---\n\n## ${section.title}\n\n`;

    for (const item of section.items) {
      const filePath = path.join(CONTENT_DIR, item.file);
      if (!fs.existsSync(filePath)) continue;

      const content = fs.readFileSync(filePath, 'utf-8');
      const frontmatter = extractFrontmatter(content);
      const title = frontmatter.title || item.label;

      output += `### ${title}\n\n`;
      output += `Source: ${SITE_URL}/${pagePath('en', item.file)}\n\n`;
      output += stripJsx(content);
      output += '\n\n';
    }
  }

  return output;
}

function listMdx(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listMdx(full);
    return entry.name.endsWith('.mdx') ? [full] : [];
  });
}

// Writes public/<locale>/<route>.md, so /en/api/webhooks is also served as /en/api/webhooks.md
function generatePageMarkdown() {
  let count = 0;
  for (const locale of ['en', 'vi']) {
    fs.rmSync(path.join(PUBLIC_DIR, locale), {recursive: true, force: true});
    const contentDir = path.join(CONTENT_ROOT, locale);

    for (const filePath of listMdx(contentDir)) {
      const page = pagePath(locale, path.relative(contentDir, filePath).split(path.sep).join('/'));
      const content = fs.readFileSync(filePath, 'utf-8');
      const {title, description} = extractFrontmatter(content);
      let body = stripJsx(content);
      if (title && !body.startsWith('# ')) body = `# ${title}\n\n${body}`;
      const header = [description && `> ${description}`, `Source: ${SITE_URL}/${page}`].filter(Boolean).join('\n\n');

      const outFile = path.join(PUBLIC_DIR, `${page}.md`);
      fs.mkdirSync(path.dirname(outFile), {recursive: true});
      fs.writeFileSync(outFile, `${header}\n\n${body}\n`);
      count++;
    }
  }
  return count;
}

// Main execution
console.log('Generating llms.txt, llms-vi.txt, llms-full.txt and per-page markdown...');

const llmsTxt = generateLlmsTxt('en');
const llmsViTxt = generateLlmsTxt('vi');
const llmsFullTxt = generateLlmsFullTxt();

fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt);
fs.writeFileSync(path.join(PUBLIC_DIR, 'llms-vi.txt'), llmsViTxt);
fs.writeFileSync(path.join(PUBLIC_DIR, 'llms-full.txt'), llmsFullTxt);
const pageCount = generatePageMarkdown();

console.log(`✅ Generated public/llms.txt (${llmsTxt.length} chars)`);
console.log(`✅ Generated public/llms-vi.txt (${llmsViTxt.length} chars)`);
console.log(`✅ Generated public/llms-full.txt (${llmsFullTxt.length} chars)`);
console.log(`✅ Generated ${pageCount} per-page .md files in public/en, public/vi`);
