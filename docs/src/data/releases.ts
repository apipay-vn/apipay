export interface ReleaseNote {
  version: string;
  date: string;
  features: string[];
  fixes: string[];
  improvements: string[];
  anchor: string;
}

export type ReleaseLocale = 'en' | 'vi';

export interface ReleaseMonthGroup {
  anchor: string;
  releases: ReleaseNote[];
}

interface ReleaseSidebarChild {
  label: string;
  href: string;
}

type ReleaseSeed = Omit<ReleaseNote, 'anchor'>;

function getReleaseMonthAnchor(date: string): string {
  return date.slice(0, 7);
}

function withAnchors(releases: ReleaseSeed[]): ReleaseNote[] {
  return releases.map(release => ({
    ...release,
    anchor: getReleaseMonthAnchor(release.date),
  }));
}

export function getReleaseMonthGroups(releases: ReleaseNote[]): ReleaseMonthGroup[] {
  const groups = new Map<string, ReleaseMonthGroup>();

  for (const release of releases) {
    const existing = groups.get(release.anchor);

    if (existing) {
      existing.releases.push(release);
      continue;
    }

    groups.set(release.anchor, {
      anchor: release.anchor,
      releases: [release],
    });
  }

  return Array.from(groups.values());
}

export function formatReleaseMonthLabel(anchor: string, locale: ReleaseLocale): string {
  const [year, month] = anchor.split('-');

  if (!year || !month) {
    return anchor;
  }

  if (locale === 'vi') {
    return `Tháng ${Number(month)}/${year}`;
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${year}-${month}-01T00:00:00Z`));
}

export function getReleaseSidebarChildren(releases: ReleaseNote[], locale: ReleaseLocale): ReleaseSidebarChild[] {
  return getReleaseMonthGroups(releases).map(({anchor}) => ({
    label: formatReleaseMonthLabel(anchor, locale),
    href: `/${locale}/releases#${anchor}`,
  }));
}

export const enReleases: ReleaseNote[] = withAnchors([
  {
    version: '1.41.0',
    date: '2026-12-29',
    features: [
      'Live API keys now need two-factor authentication (2FA) or a passkey — to create, replace or view a live key, or to download the WooCommerce, WHMCS or HostBill plugin. If you have neither, the dashboard helps you turn on 2FA first, in about a minute. Keys you already use keep working, and test keys never ask.',
      'Revoking a key, disconnecting a bank or turning on 2FA now asks for a passkey or 2FA. Without either, ApiPay emails you a 6-digit code.',
      'Money out on Overview — when an ACB account has money-out notifications on, Overview now shows how much money went out and adds it to the trend chart. If you only receive money, nothing changes.',
      'Filter by money in or money out on the Transactions page, for accounts with money-out notifications on. Exports follow the filter.',
      'Metrics API — list only money in or money out with the `type` parameter, and read `totalOut` and `countOut` in the overview.',
    ],
    fixes: [],
    improvements: [
      'Turning a bank on or off no longer asks for a passkey or 2FA, in the dashboard and through the API.',
      'CLI — `apipay keys:create` and `keys:revoke` work with accounts that have 2FA, and `--replace` keeps the old key working if the request is refused. Update with `npm install -g apipay`.',
      'Docs — a button to go back to the top of long pages.',
    ],
  },
  {
    version: '1.40.0',
    date: '2026-12-27',
    features: [
      'Money-out notifications for ACB — ApiPay can now also record money that leaves an ACB account. On the Banks page, open Actions on the account and choose Turn on money-out notifications, then enter the OTP that ACB sends to the account holder. You get an email about each one, and you can choose Telegram, Slack, Lark, Discord or browser in the Money Out (ACB) row of Notification Channels. Money-out transactions show in Transactions with a minus sign. They count toward your plan, like money in. Overview totals and charts still show money in only.',
      '`transaction.out` webhook event — choose it when you create or edit a webhook to receive money-out transactions. Check the event in your code before you mark an order as paid.',
      'ApiPay Connect customer page — each customer now has a page with all their linked banks, where you can search, turn a bank on or off, or remove it. You can also delete a customer who has no linked banks left.',
      'Lock your API key to your servers — when your live key has been used from only a few stable IPs, the API Keys page offers to allow only those IPs, in one click.',
    ],
    fixes: [
      'Vietcombank and TPBank — if you approve the link in your banking app later, up to 7 days after the request, the account now activates by itself and you are notified.',
      'Business accounts — when a tax code cannot be found, you can type the company details yourself at sign-up and in account settings.',
      'A bank transfer for an ApiPay bill that was already paid or cancelled is now added to your balance.',
      'New transactions appear live again after a connection problem, without reloading the page.',
    ],
    improvements: [
      'The transaction trend on Overview now shows one bar per day, or per week for long periods, with an average line. Days without payments show as 0.',
      'The dashboard loads faster and scrolls more smoothly, and Overview charts are easier to read on phones and tablets.',
      'ApiPay Connect — links made in the dashboard now last 3 days, and the customer list has search and pages.',
      'The Vibe Code prompt now has your AI agent test a payment on your own computer first. You can copy it before you have an API key or a linked bank.',
      'The QR image of a paid payment request stops working 24 hours after payment, so nobody pays an old order again.',
      'New passwords that appear in a public data leak are no longer accepted. Your current password still works.',
      'Emails are shorter, have a new look, and are readable in dark mode. You also get an email when an AI app is connected to or disconnected from your account.',
    ],
  },
  {
    version: '1.39.0',
    date: '2026-12-22',
    features: [
      'Low-balance warning — when your balance covers fewer than 100 more transactions, ApiPay tells you by email, in the dashboard, on your phone, and in the chat channels you connected. The same channels tell you if service stops because the balance ran out.',
      'Enough for the next renewal — in the last month of your term, the top-up form offers the amount your next renewal still needs. If auto-renew is on and you have some balance but not enough, the reminder email and the renewal banner tell you how much to top up, with a button for it.',
    ],
    fixes: [
      'The top-up QR shows its real time left, up to 60 minutes.',
      'If your balance runs out again in the same month, you are told again.',
    ],
    improvements: [
      'Auto-renew from balance — a top-up during the renewal window renews your plan right away instead of the next morning. The confirmation shows how much was charged and what is left.',
      'The 80% and 100% quota emails show how many more transactions your balance covers, and no longer ask you to top up when it covers 100 or more.',
    ],
  },
  {
    version: '1.38.0',
    date: '2026-12-22',
    features: [
      'Payment requests on VietinBank — turn on Add a few VND when amounts match in the Payment page settings, and each open request gets its own amount, such as 399,000đ and 399,001đ.',
    ],
    fixes: [
      'When a transfer arrives without content, ApiPay no longer picks between payment requests for the same amount. It completes a request only when it is the only match.',
    ],
    improvements: [
      'VietinBank payment requests created without an expiry date now expire after 10 minutes. Other banks keep 90 days.',
    ],
  },
  {
    version: '1.37.0',
    date: '2026-12-14',
    features: [
      'New Overview — recent transactions sit next to the cash-flow chart, and your top 5 accounts show their share of volume. Each figure has a tooltip with its exact date range and the average per transaction. Use Arrange cards to move, hide, or bring back cards, and Refresh to reload. The usage meter comes first by default.',
      'Hide amounts — one button on Overview hides every amount and transaction count across the dashboard: figures, charts, balance, usage meter, top accounts, and recent transactions. Your choice is remembered on this device.',
      'Simpler sidebar — the pages you use every day come first. Integrations open from All integrations; Plan, usage ledger, invoices, and affiliates sit together under Billing; Tools, Help & Support, and Settings are folded at the bottom.',
      'Mobile app — choose which events a webhook receives when you create or edit it, and see the events on each webhook and delivery card.',
    ],
    fixes: [
      'A webhook set to Selected banks now asks you to pick at least one bank before it saves.',
      'Agribank, VietinBank, and HDBank logos now show on the payment page.',
      'On phones, long webhook URLs and ids wrap inside dialogs, the Overview works by touch, and the VietQR paste hint is hidden because pasting an image does not work there.',
      'Live Test reads Send a test event, and Inspect on a history row scrolls straight to the result.',
      'The mobile app switch stays visible in dark mode.',
    ],
    improvements: [
      'Free plan — connect up to two bank accounts. Disabled accounts and accounts awaiting confirmation count toward the two. Banks you linked before this change stay linked, including when you move to the free plan.',
      'One free plan per person — the free plan cannot be activated, and a bank cannot be added on it, with a phone number or bank account that already belongs to another account with a plan.',
      'Paying ApiPay by bank transfer — the minimum transfer is 50,000đ. When a plan, renewal, or overage payment comes to less, you transfer 50,000đ and the extra goes to your balance. Paying fully from your balance is not affected.',
      'Each top-up is limited to 300,000,000đ. Payment requests from the API, WooCommerce, WHMCS, and HostBill reject amounts that are negative, fractional, or larger than a QR can carry.',
      'Tax code lookup rejects a tax code with a wrong check digit right away, without charging.',
    ],
  },
  {
    version: '1.36.0',
    date: '2026-11-28',
    features: [
      'Webhook events — choose which events each webhook receives. The new `payment_request.completed` event is sent as soon as a payment request is paid, together with the payment request and the matching transaction. Pick events in the Events section when you add or edit a webhook. New webhooks start with `transaction.in`; existing webhooks keep receiving `transaction.in` and `transaction.out`. Sandbox webhooks support these events too.',
      'More detail in the webhook delivery log — each delivery shows the event, how long your server took to respond, the number of retries, and the content that was sent.',
      'Account lookup — check the account holder’s name from a bank and account number before you transfer. It works with more than 50 banks and wallets on the NAPAS network. Open Products > Account Lookup in the dashboard, or use the API. Each lookup costs 300đ, whether or not a name is found; you are not charged if the lookup returns an error. You accept the lookup policy once, before your first lookup.',
      'Tax code lookup — find a business’s name and address from its tax code in Products > Tax Code Lookup, or through the API. A lookup costs 10đ when the business is found and 5đ when it is not.',
      'Recent lookup results are saved on your device, so opening one again costs nothing. Paste a VietQR image or code into Account Lookup and it fills in the bank and account number for you. Try a sample to see a real result for free.',
      'Free VietQR decoder — read any VietQR code from an image, your camera, or pasted text at qr.apipay.vn. It shows the bank, account number, amount, transfer content, and receiver, and checks that the code is valid. The QR generator now has suggested amounts, shows the amount in words, and can fill in the form from a QR you paste.',
      'Agribank is now available for linking. Personal and household business accounts link with an OTP, which may include letters. The account must be registered for e-commerce with Agribank first. Business accounts are activated by our team.',
      'Usage ledger — a new page under Invoices shows your usage day by day: transactions in and out, billable transactions, webhooks delivered and failed, notifications sent, and payment requests created and paid. View the current or previous cycle, this month or last month, or this year. The usage card also shows how many transactions you have left and roughly when they will run out.',
      'AI Agent — MCP, Skills, and the CLI now share one AI Agent page in the sidebar. The ApiPay skill can be installed as a Claude Code plugin, and the MCP server and CLI ask you to confirm before any action that changes your data.',
      'Payment page — the amount is also shown in Vietnamese words, a scan line moves across the QR while it waits for payment, and a full success screen appears once it is paid. The bank app buttons are back for VietinBank iPay, BIDV SmartBanking, OCB OMNI, ACB ONE, and MB Bank; they open the app with the amount and transfer content already filled in.',
    ],
    fixes: [
      'If you transfer more than the requested top-up amount, the full amount received is now credited.',
      'Removing a bank that requires the account holder’s OTP now asks for it, and the bank stays linked until the OTP is confirmed.',
      'Switching between sandbox and live now refreshes every page, so data from the other mode no longer shows. The sandbox banner has a one-click Switch to live button, and you can exit the sandbox guide at any step.',
      'On phones, the payment page no longer breaks the amount or transfer content across lines, and long merchant names no longer overlap the language and theme buttons.',
      'Wide tables no longer make the whole dashboard page scroll sideways.',
    ],
    improvements: [
      'Live webhook URLs must use HTTPS on the default port 443 when you add a webhook or change its URL. Existing webhooks keep working, and sandbox webhooks still accept HTTP. The same applies to payment notification URLs for WooCommerce, WHMCS, and HostBill.',
      'Sandbox API keys are not accepted for Commerce and payment page settings, which have no sandbox data; the API returns `live_key_required`. Use your live key there.',
      '`GET /v1/client/metrics/summary` has been removed; use the overview endpoint instead. Update the CLI to 1.17.1 or later so `apipay metrics:summary` keeps working.',
      'API responses for transactions, payment requests, and the banks on a webhook now include the bank logo, brand name, and nickname.',
      'Payment Requests shows a Link a bank card when you have no bank linked yet, and you get one reminder email 3 days after sign-up if you still have not linked a bank.',
      'Password reset links, email verification links, and emailed sign-in codes now expire after 5 minutes.',
      'After repeated wrong passwords, sign-in to that account is paused for a while. Wrong two-factor and recovery codes are limited the same way.',
      'Every API route now has a per-IP rate limit. If you get a 429, wait a moment and try again.',
    ],
  },
  {
    version: '1.35.0',
    date: '2026-11-16',
    features: [
      'Overview redesign — the Overview page now reads top to bottom: one summary card with money in and transactions for the period and for today, the transaction chart beside a Webhook health chart (delivered, failed, and in progress), an hourly chart, amount and bank breakdowns, and recent transactions. The notifications sent stat is removed.',
      'Arrange cards — hold any card on Overview, or choose Arrange cards in the actions menu, then drag rows up and down or swap the two cards in a row. Reset restores the default order. Your order is saved in this browser.',
      'Time in date filters — the date range picker now takes a start and end time, so you can look at an exact window such as 08:00 to 12:00.',
      'Two-factor recovery codes — turning on two-factor authentication now gives you ten one-time recovery codes. If you lose your phone, use one to sign in or to turn off two-factor authentication; you get an email each time a code is used. Generate new codes in the Credentials tab with an authenticator code.',
      'IP allowlist for API keys — on the API Keys page, list up to 20 IP addresses or ranges that may use your live API key. Calls from any other IP are refused with `ip_not_allowed` and you get an alert. The list also covers WooCommerce, WHMCS, and HostBill, so add your store server. The card shows recent caller IPs you can add in one click. Sandbox keys are not restricted, and the list stays when you rotate your key.',
      'Login activity details — each sign-in now shows the device, browser, IP address, city, country, and internet provider, and marks This device. Sign-ins from the ApiPay mobile app show as the ApiPay app.',
      'A seasonal Teachers’ Day and Christmas look for the ApiPay mascot.',
    ],
    fixes: [
      'With the glass effect on, toggle groups such as the QR style picker and the webhook bank picker now show which item is selected.',
      'Chart bars are rounded and no longer stretch into a wide block when there is only one bank or one bar.',
    ],
    improvements: [
      'The ApiPay Connect customers list shows whether each customer has an open link and when it expires. Revoke link now asks you to confirm, and creating a new link while one is open warns that the old link stops working.',
      'Lists show first and last page buttons, on phones too.',
      'The Free plan paused email is shorter and says how to activate the plan again.',
    ],
  },
  {
    version: '1.34.0',
    date: '2026-11-13',
    features: [
      'ApiPay Connect — let your customers link their own receiving bank accounts, with no tech team needed. Open ApiPay Connect on the Banks page, add a customer, and create a link, then send the link or download its QR code. The customer links a bank on an ApiPay page; the account appears in your Banks list with a Customer badge, and transaction webhooks say which customer it belongs to. Each link works once and lasts up to 1 day, a new link replaces the previous one, and you can revoke a customer’s link at any time. Available to account owners outside sandbox, and through the API.',
      'Emailed sign-in code — signing in with a password on a new device now asks for a 6-digit code sent to your email, unless you use an authenticator app. After the code, that device is trusted for 30 days, until you sign out all devices or change your password. This applies to the dashboard, the mobile app, and the CLI (`apipay login --password`).',
      'Login activity — the Security tab now groups your sign-in methods and lists recent sign-ins and failed attempts on your account, including your staff.',
      'Glass effect — the dashboard and the payment page have a new translucent glass look. On the dashboard, turn it off in Settings > Appearance > Glass effect if it feels slow.',
      'Mobile app update — the glass look, dark mode that follows your phone setting, and the same font as the dashboard.',
      'New QR style — QR images from the qr_only and trademark templates use rounded dots and frames, with the ApiPay mark in the centre.',
      'VIB payment speaker help — when VIB rejects a link because the payment speaker is not registered in VIB Business, the link page shows the steps to fix it and opens the VIB guide.',
    ],
    fixes: [
      'Top-up and plan purchase payment requests now stay open for 60 minutes, so a transfer that arrives after 10 minutes is still matched.',
      'The payment page countdown now shows the real time left when a payment request expires within 10 minutes.',
    ],
    improvements: [
      'Bank search works the same everywhere: type words in any order, with or without Vietnamese accents, to match the bank name, nickname, account number, virtual account, or account holder (for example "pgbank tuan"). The Create QR dialog shows a search box when you have more than 7 accounts.',
      'The Banks list, support tickets, and affiliate commission history load one page at a time, so large accounts open faster.',
      'The setup guide on Overview can be hidden with Hide guide.',
      'Overage charges that took your balance below zero are now added to your next plan purchase, plan change, or renewal as their own line. Until then the balance shows as Debt.',
      'Free plan: if a monthly cycle ends with no transactions, the Free plan pauses and your bank accounts are turned off. You receive an email; activate the Free plan again from the dashboard to turn your banks back on.',
      'Transaction export is now available only in the dashboard. It asks for a security check, and for your two-factor code when two-factor authentication is on. Staff exports are limited to 50,000 transactions; choose a shorter date range for more.',
      'Signing out all devices, changing or resetting your password, or turning on two-factor authentication now also signs out your staff; they sign in again with their password. Adding a staff member or setting a staff password asks for your two-factor code when it is on.',
      'Staff cannot set redirect, plugin, or custom domain fields on payment requests, and cannot cancel payment requests created by WooCommerce, WHMCS, HostBill, or Commerce checkouts. Staff without access to bank accounts or payment requests no longer see bank account numbers.',
      'The add-staff dialog is grouped into sign-in details, staff details, and access, and can generate a password for you.',
      'The available banks API lists Coming soon and Maintenance banks only when you pass `includeUnavailable=true`.',
    ],
  },
  {
    version: '1.33.0',
    date: '2026-11-09',
    features: [
      'Bank nicknames everywhere — transactions, payment requests, webhooks, and bank pickers now show the nickname you gave each bank account. Search by nickname or full account number, and bank pickers become searchable when you have many accounts.',
      'Setup guide on Overview — a short guide walks you through linking a bank, creating a webhook, your first payment request, and your first API key, and shows how far along you are.',
      'Stores (beta) — Stores is back in the sidebar under Integrations and on the Integrations page.',
      'Agribank and HDBank are now listed as Coming soon. Shinhan is marked Maintenance for new links; Shinhan accounts you already linked keep working.',
      'Dashboard realtime setting — a new notification setting turns live pop-ups and automatic chart refresh on or off when a transaction arrives. Turn it off if your account receives many transactions.',
      'Easier two-factor codes — authenticator codes are entered in six separate boxes. Pasting a code fills every box, and sign-in submits automatically after the sixth digit.',
    ],
    fixes: [
      'The payment page shows the expiry date only when the payment request expires within a week.',
      'Role dialogs now scroll properly, and long names or emails no longer overflow on phones.',
      'Closing the browser notification prompt now hides it for 7 days.',
    ],
    improvements: [
      'Payment requests created without an expiry date now expire after 90 days.',
      'Payment request content must contain at least 2 letters or digits, so payments can be matched reliably.',
      'Payment received alerts in Telegram, Slack, Lark, and Discord are limited to 20 per minute per account, so busy accounts do not flood your channels. Email summaries still include every transaction.',
      'The dashboard now waits up to 10 minutes while you approve a Vietcombank or TPBank link in the bank app.',
      'The Integrations page is grouped into Connect & payments and Commerce & platforms.',
      'Sandbox mode hides MCP, Commerce, and the usage card, which only apply to live accounts.',
      'CLI sign-in approval links now expire after 5 minutes, and the approval page shows which device and network made the request.',
      'Your profile phone number must be a valid Vietnamese mobile number.',
      'The Overview page loads faster for accounts with many transactions.',
    ],
  },
  {
    version: '1.32.0',
    date: '2026-10-31',
    features: [
      'Approve TPBank links in the TPBank app — every TPBank account type now connects by approving the request in the TPBank app instead of waiting for manual activation. The dashboard waits for your approval and activates the account automatically.',
      'Vietcombank personal accounts — connect a Vietcombank personal account by approving it in the Vietcombank app (scan the QR code when you link from a computer). Personal accounts receive a virtual account number; business and household business accounts keep the original account number.',
      'Sign out all devices — a new button in Security ends every signed-in session on your account at once. Changing or resetting your password, or turning on two-factor authentication, now also signs out existing sessions. API keys keep working.',
      'Monthly renewal for Free and Pay-as-you-go plans — each time your monthly quota resets you receive a 0đ renewal invoice and an email with the next reset date.',
      'Bank linking guide — the add-bank form shows a card that opens the selected bank’s step-by-step linking guide in your language.',
      'Mobile app update — date ranges and filters for transactions and payment requests, bank logos, linking banks directly from the app (including TPBank and Vietcombank in-app approval), and a refreshed look with grouped settings.',
    ],
    fixes: [
      'Monthly usage cycles now always renew on your plan’s start day instead of shifting one day later each month, and a paid plan’s last cycle ends on its expiry date.',
      'Pay-as-you-go plans no longer get an expiry date, so service is never paused at the end of a term.',
      'Mobile app: pending and unmatched transactions are no longer shown as Failed, and a bank waiting for in-app approval is no longer reported as linked.',
      'Payment speaker: the Stop button works for every session again, and a stopped session’s live link no longer shows its QR code or transactions.',
    ],
    improvements: [
      'Webhooks, API keys, notification channels, Google Sheets, plugin downloads, and payment requests now require at least one active bank account; until then these pages show a prompt to add a bank. You can still turn off or delete existing webhooks at any time.',
      'Downloading the WooCommerce, WHMCS, or HostBill plugin asks for extra confirmation, because the package contains your secret key. Only the account owner can download it from the dashboard.',
      'API key secrets are hidden in the key list and shown only after you confirm with Reveal.',
      'Resending a webhook manually now includes the same Idempotency-Key and ApiPay-Delivery-Id headers as automatic deliveries, so your server can deduplicate it.',
      'Webhook URLs that contain a username or password (for example https://user:pass@example.com) are no longer accepted.',
      'Switching to a different plan now starts a new usage cycle with the full quota by default. Renewing your current plan keeps your existing cycle.',
      'Payment speaker live links use longer, harder-to-guess IDs. Start a new session to get a new link.',
      'Extra transactions on the Free plan are now 380đ each. Paid plan extra transactions stay at 350đ.',
      'An active TPBank account cannot be deleted from the dashboard; turn it off instead, or contact support to remove it.',
    ],
  },
  {
    version: '1.31.0',
    date: '2026-10-13',
    features: [
      'Open the bank app from the payment page — on a phone, customers tap their bank and the bank app opens with the account number, amount, and transfer memo already filled in. Works with BIDV, ACB, VietinBank, OCB, MB Bank, VPBank, and Sacombank. The same links are available through the API (List Bank Apps and Create Bank App Link) for your own checkout page.',
      'VIB business accounts now connect online, with no manual activation.',
      'Payment speaker settings — adjust speed, volume, and delay before speaking, choose whether the bank name is read first, and preview the voice with any demo amount before you start.',
      'Share bank QR — share or download the QR image of a linked bank account directly from the dashboard.',
    ],
    fixes: [
      'Real-time notifications, Live Test, and the activity log now show the bank name instead of a bank code, and the payment speaker plays the bank introduction again.',
      'Renewal invoices on quota plans no longer include extra usage that was already charged to your balance.',
    ],
    improvements: [
      'Your current plan card now shows plan details and how many days or months are left, and the usage card shows used and remaining transactions with clear colour cues. The recent invoices card has a cleaner layout.',
      'Transactions, payment requests, and bank accounts show a clear message with a Retry button if they fail to load, and lists across the dashboard use the same pagination with 10 rows per page.',
      'Webhook URLs must point to your own server; ApiPay addresses are no longer accepted as webhook destinations.',
      'A seasonal Halloween look for the ApiPay mascot.',
    ],
  },
  {
    version: '1.30.0',
    date: '2026-10-02',
    features: [
      'Bank memo names — give each linked bank account a nickname so you can tell accounts apart at a glance. The memo name is optional when adding a bank and can be changed or cleared from the bank row menu. It is shown only in your dashboard; customers never see it.',
    ],
    fixes: [],
    improvements: [],
  },
  {
    version: '1.29.0',
    date: '2026-09-30',
    features: [
      'Stores and staff (Beta) — organize your receiving bank accounts into stores and invite your team. Each staff member signs in with their own email and password and sees only the stores you assign, so someone at one location never sees another location’s payments.',
      'Custom permissions — give a staff member exactly what they need with a reusable permission set: view or export transactions, view, create, or cancel payment requests, view sales receipts, bank accounts, and webhooks. Start from Viewer or Cashier, or use a one-click preset for Store manager, Accountant, or Staff.',
      'Activity log — review staff sign-ins and recorded changes to staff access, receiving-account assignments, and permission sets in one place.',
      'Staff on the mobile app — your team can sign in to the ApiPay mobile app with the same email and password, choose their store, and use only the features they have permission to access.',
      'Extra confirmation for sensitive actions — after you first set up a passkey or two-factor authentication, revealing, creating, or revoking an API key and switching a bank account on or off require confirmation. Accounts that have never set up either method can continue without confirmation.',
      'Organize receiving accounts by store — add a bank account to a store, move it to another store, or leave it unassigned at any time. Each receiving account belongs to at most one store.',
    ],
    fixes: [],
    improvements: [
      'A new Getting started card on the dashboard guides you through the first steps: connect a bank, create a store, and invite your team.',
      'Commerce now sits under Integrations in the sidebar, together with your other integrations.',
      'Clearer empty states across the dashboard and a tidier webhook delivery log make it easier to see what to do next.',
      'Support ticket emails are easier to read, with a cleaner and more consistent layout.',
    ],
  },
  {
    version: '1.28.0',
    date: '2026-09-27',
    features: [
      'TPBank support — connect TPBank personal, business, or household business accounts to receive automated bank transfer payments and real-time transaction webhooks. Every TPBank account type is activated manually.',
    ],
    fixes: [],
    improvements: [],
  },
  {
    version: '1.27.0',
    date: '2026-09-22',
    features: [
      'Daily total in payment notifications — a new {{data.todayTotal}} variable for custom notification templates (Slack, Discord, Telegram, Lark, in-app and email) shows the total amount received today across all your banks, in Vietnam time.',
      'Yesterday quick filter — the date range picker now includes Yesterday on the dashboard, transactions, payment requests, invoices, audit log, and admin chat screens.',
    ],
    fixes: [
      'Date filters now follow the Vietnam calendar day — dateFrom and dateTo on payment requests, webhook deliveries, and metrics are interpreted in Asia/Ho_Chi_Minh (UTC+7) instead of UTC, so filters no longer skip transactions received between midnight and 7am Vietnam time.',
    ],
    improvements: [
      'Notification channels now format amounts as VND (for example 100.000 ₫) in Slack, Discord, Telegram, and Lark messages.',
    ],
  },
  {
    version: '1.26.0',
    date: '2026-09-20',
    features: [
      'MSB support — connect MSB business, household business, or personal accounts to receive automated bank transfer payments and real-time transaction webhooks. MSB connections are activated manually.',
      'Pay for your plan with balance — apply your prepaid balance at checkout and transfer only the remaining amount by bank. Balance can also cover renewals automatically.',
      'Webhook delivery management — search deliveries by reference, content, VA, or bank, and resend a failed delivery directly from the delivery log.',
    ],
    fixes: [],
    improvements: [
      'Legacy bank-slot plans ended on 15 September 2026. Remaining unused plan value is credited to your ApiPay balance, or refunded to your bank account on request. A dashboard banner links to the announcement.',
      'Plan expiry reminders — emails are sent 3, 2, and 1 day before your plan expires, with follow-ups after expiry.',
      'Clearer extra-usage handling — you can exceed your monthly quota by up to 100 transactions. Emails warn at 50 and 100 extra transactions, and a daily summary keeps you informed.',
      'Bank connections are paused rather than removed when a plan ends or balance runs out. Renew or top up your balance to resume without reconnecting.',
      'Enterprise custom plans — private, high-volume quota plans above 500,000 transactions/month are available on request.',
      'Sign-up now includes an extra verification step to keep automated fake accounts off the platform.',
      'Improved VPBank household business account connection and naming.',
    ],
  },
  {
    version: '1.25.0',
    date: '2026-09-10',
    features: [
      'Usage Quota Billing — pricing is now based on monthly successful transactions. Start with a free plan (60 tx/month) or pick a paid tier from 200 to 500,000 tx/month. See the current plan limits in Subscription.',
      'Free plan — activate from Dashboard → Settings → Subscription at no cost. Extra successful transactions are 350 VND each from prepaid balance. Paid extra usage uses that plan’s rate so service is not interrupted when you exceed quota.',
    ],
    fixes: [],
    improvements: [
      'Listed prices are the checkout total (no extra tax at purchase). Track included usage and prepaid balance from the Subscription page.',
      'Legacy bank-slot plans remain usable until they expire and do not auto-renew. You can switch to a quota plan now; unused value is applied to the new plan and leftover credit goes to prepaid balance.',
    ],
  },
  {
    version: '1.24.0',
    date: '2026-09-07',
    features: [
      'Commerce Customers & Send Invoice — manage customer directory in the dashboard, API, and MCP: automatically saved on checkout, searchable, view recent payments and invoices, and send VietQR payment request links directly to customer email.',
    ],
    fixes: [],
    improvements: [
      'Payment request emails sent to customers clearly state payment-request status and include the official VAT disclaimer.',
    ],
  },
  {
    version: '1.23.0',
    date: '2026-09-07',
    features: [
      'Commerce invoice management — view invoices for Commerce purchases in the dashboard and via API: list and search invoices, open details with line items, download the invoice PDF, and update buyer details (name, email, tax code, address) when needed.',
      'Delete prices — permanently remove a price in the dashboard or delete it from the API or MCP. Only unused prices can be deleted; prices that already have payments must be archived instead.',
    ],
    fixes: [],
    improvements: [
      'VAT disclaimer on invoices — invoices now show a VAT disclaimer in the dashboard and admin invoice views.',
    ],
  },
  {
    version: '1.22.0',
    date: '2026-09-06',
    features: [],
    fixes: [],
    improvements: [
      'The 72-hour free trial is discontinued. New accounts choose a paid plan from Pricing. Existing trial accounts are reset to no plan.',
    ],
  },
  {
    version: '1.21.0',
    date: '2026-09-06',
    features: [
      'Reusable Commerce payment links — copy one URL from a price and share it. Each customer who opens it gets their own QR. Archiving the price pauses the link.',
      'Buyer checkout on the payment page — name and email before the QR, optional company tax code and address. After payment, the receipt PDF is emailed to the buyer.',
      'Product image on Commerce — upload PNG, JPEG, or WebP in the dashboard; it shows on checkout and opens a viewer when clicked.',
    ],
    fixes: [],
    improvements: [
      'Each Commerce checkout now gets its own transfer content, so two buyers paying the same amount are never matched to the wrong order.',
    ],
  },
  {
    version: '1.20.0',
    date: '2026-09-04',
    features: [
      'Commerce — create products and prices in the dashboard or API, then open a payment link from a price. The amount is copied onto that link once, so later product or price edits never change a link a customer already has.',
      'MCP Commerce tools — list, create, and update products and prices from your AI assistant, and create a payment from a price id.',
    ],
    fixes: [],
    improvements: ['You can now send a follow-up on an open support ticket without waiting for it to close.'],
  },
  {
    version: '1.19.1',
    date: '2026-08-23',
    features: [
      'VPBank (VPB) business and household business support — connect VPBank business and household business accounts for automated bank transfer payments, real-time transaction webhooks, and streamlined manual activation. Personal accounts remain available with the online flow.',
    ],
    fixes: [],
    improvements: [],
  },
  {
    version: '1.19.0',
    date: '2026-08-23',
    features: [
      'Live Test — simulate a real payment through a connected bank account and your real webhook destination, without moving money. Verify the full flow — payload, signature, and delivery — before going live.',
    ],
    fixes: [],
    improvements: [
      'Transaction times in browser push notifications now display in Vietnam time (GMT+7).',
      'More reliable bank payment processing — fewer missed transactions during service interruptions.',
      'Payment Speaker (Ting) — smoother live voice announcements with more robust session history.',
      'Clearer bank connection guidance — the connect form now explains when ApiPay issues a virtual account (VA) number and how transfers to that VA are matched automatically.',
    ],
  },
  {
    version: '1.18.0',
    date: '2026-08-14',
    features: [
      'Vietcombank (VCB) support — connect Vietcombank business and household business accounts for automated bank transfer payments, real-time transaction webhooks, and streamlined manual activation.',
    ],
    fixes: [],
    improvements: [
      'Bank selection UX — automatically defaults to the first supported account type when selecting banks with restricted account type availability.',
    ],
  },
  {
    version: '1.17.0',
    date: '2026-08-13',
    features: [
      'Sandbox Mode — a dedicated test environment to try ApiPay before going live. Test API keys, a fake bank account, and test payment requests let you run your full integration flow without real money or any impact on your live data.',
    ],
    fixes: [],
    improvements: [
      'Sandbox webhooks work like production — same payload structure plus a sandbox flag, so your handler can tell test events from real ones.',
      'Cleanup controls — clear sandbox history or reset the sandbox environment anytime, without touching live data.',
    ],
  },
  {
    version: '1.16.0',
    date: '2026-08-09',
    features: [
      "Web push notifications — receive instant browser alerts for new payments, ticket replies, and account activity. No need to keep the dashboard open — notifications arrive in real time, even when you're on another tab.",
      'Bank portfolio overview — a new dashboard section shows aggregated stats across all your linked banks, including reconciliation status and transaction summaries in one place.',
      'Richer support ticket replies — replies in support tickets now support Markdown formatting, code snippets, and inline image previews for attached files. Communicating with our team is clearer than ever.',
      'Trial shop insights — new trial accounts get monthly bank usage reports so you can evaluate the platform with full visibility into your test activity.',
    ],
    fixes: [],
    improvements: [
      'Faster dashboard — metrics and data tables are now paginated, keeping the dashboard snappy even with large volumes of transactions and bank accounts.',
      'Smoother account deletion — the account closure process now validates linked banks and subscriptions more thoroughly, with clearer error messages when something needs your attention first.',
      'Background sandbox processing — test transactions in the sandbox now run asynchronously with live status updates, making the testing experience feel more like production.',
    ],
  },
  {
    version: '1.15.0',
    date: '2026-08-02',
    features: [
      'VAT on plans & invoices — VAT is now calculated and displayed during plan checkout, on invoices, and in the purchase confirmation. Invoices show the original amount with a strikethrough when VAT applies, and the tax note adapts based on your billing profile.',
      'Support ticketing — submit support tickets directly from the dashboard, track their status, and reply to ongoing conversations. Accessible from the sidebar, Help page, and the floating help button.',
      'Account deletion — delete your ApiPay account directly from Account Settings. The system validates eligibility and guides you through confirmation steps.',
      'New plans: TITAN & INFINITY — two new top-tier plans for high-volume businesses. All existing plans (PRO, TEAM, BUSINESS, ELITE) have updated pricing. A promotional BASIC plan is also available for qualifying new customers.',
      'Early plan renewal — renew your plan before the official renewal window. A dashboard banner clearly shows when early renewal is available.',
    ],
    fixes: [
      'Clearer support reply notifications — ticket reply messages are now more direct in both English and Vietnamese.',
    ],
    improvements: [
      'Smarter plan changes — credits now account for multiple invoices and prorated usage when switching plans, with a clear note about what happens to unused time when downgrading.',
      'Dashboard typography refresh — switched from IBM Plex Mono to IBM Plex Sans for better readability. Space Grotesk is available as an optional heading font.',
      'Clearer checkout — the purchase modal shows original pricing with strikethrough when discounts or VAT adjustments apply, and the tax note only appears when relevant.',
      'More reliable webhook delivery — webhook payloads handle a wider range of data types, and notification previews are trimmed to a more readable length.',
    ],
  },
  {
    version: '1.14.0',
    date: '2026-07-21',
    features: [
      'Payment Speaker (Ting) — hear real-time voice announcements the moment a customer completes a payment. Stay on top of every transaction without watching the screen — ideal for busy store counters and shared workspaces.',
      'Multi-language voice support — the Payment Speaker speaks Vietnamese with clear, natural-sounding voices optimized for payment amounts, bank names, and transaction content.',
    ],
    fixes: [],
    improvements: [
      'Smarter plan changes — when you switch plans mid-cycle, the remaining time on your current plan is credited toward your new plan, so you only pay for what you use.',
      'Faster and more reliable transaction processing — payments and webhooks are delivered faster, with less chance of missed events during busy periods.',
      'More responsive webhook retries — failed webhook deliveries retry more quickly, helping your integrations stay in sync with less waiting.',
    ],
  },
  {
    version: '1.13.0',
    date: '2026-07-10',
    features: [
      'Public system status page — check live availability of ApiPay services at any time, including the API, documentation, website, dashboard, payment page, and VietQR gateway.',
      'Service reliability overview — review uptime for the last 1, 30, and 365 days, plus a 24-hour activity timeline for each service.',
      'Maintenance calendar — see active and upcoming maintenance windows, with a published history of past maintenance events.',
    ],
    fixes: [],
    improvements: [
      'Status page is linked from the public website footer for quick access during support or integration planning.',
      'Clearer virtual account guidance when a bank issues a virtual account number for receiving transfers and payment notifications.',
      'More reliable webhook delivery with stronger protection against duplicate payment events for the same transaction.',
      'Smoother free-trial bank connection experience with clearer next-step messaging when a bank needs attention.',
      'Stronger account security with email verification during sign-up and account recovery flows.',
      'Clearer bank-slot messaging when upgrading or changing plans, so teams know how many bank connections their plan supports.',
      'Website contact, newsletter, and feedback forms hardened against automated abuse while staying simple for real customers.',
      'Richer blog reading experience with full-size image viewing on article pages.',
    ],
  },
  {
    version: '1.12.3',
    date: '2026-06-29',
    features: [
      'Free 72-hour trial — eligible new customers can activate a free trial directly from the Pricing page to explore ApiPay before choosing a paid plan. Each account may use the trial once.',
      'Trial terms acceptance — review and accept the trial policy before activation.',
      'Trial bank connection scope — during the trial, connect one personal bank account from MB, BIDV, or VPBank.',
    ],
    fixes: [],
    improvements: [
      'Redesigned Pricing page with a dedicated trial option displayed alongside paid plans.',
      'Dashboard alert and status badge when a bank needs to be reconnected after upgrading from trial — delete the bank and add it again to resume full use.',
      'Banks requiring reconnection are excluded from payment requests, webhooks, and integration setup until refreshed.',
      'Email notification when the free trial ends, with guidance on next steps.',
      'Sidebar navigation label updated from "Plan & Billing" to "Pricing" for clearer access to plans and checkout.',
      'Improved address validation when completing your billing profile before checkout or trial activation.',
    ],
  },
  {
    version: '1.12.2',
    date: '2026-06-24',
    features: [
      'Added direct Telegram and Zalo support options in the Help page and application sidebar for seamless customer support access.',
      'Introduced comprehensive bank branding across the dashboard — displaying clean, high-resolution bank logos and names in transaction lists, admin tables, and payment request overviews.',
    ],
    fixes: [],
    improvements: [
      'Refined the bank connection onboarding workflow with a cleaner layout and updated status styling for a faster bank linking experience.',
    ],
  },
  {
    version: '1.12.1',
    date: '2026-06-16',
    features: [
      'Added support for Shinhan and Co-opBank connections, giving merchants more options for receiving and tracking bank-transfer payments.',
    ],
    fixes: [],
    improvements: [],
  },
  {
    version: '1.12.0',
    date: '2026-06-14',
    features: [
      'Added bank connections for VIB, VietinBank, Sacombank, VPBank, and PGBank, expanding the choices available for automated bank-transfer payments.',
      'Expanded connection options for personal, business, and household business accounts, subject to each bank’s supported account types.',
    ],
    fixes: [
      'Improved bank identification consistency so incoming payments are matched to the correct connected bank more reliably.',
    ],
    improvements: [
      'Made bank setup clearer with more specific requirements, verification guidance, and connection status messages for each supported bank.',
      'Updated transaction processing guidance to approximately 1–2 seconds under normal bank and network conditions.',
      'Expanded the bank API and webhook documentation with the current connection flow, supported account types, and integration examples.',
    ],
  },
  {
    version: '1.11.1',
    date: '2026-06-10',
    features: [
      'Added verification for business bank accounts, making it easier for companies to complete bank setup with the right confirmation step.',
    ],
    fixes: [],
    improvements: [
      'Improved bank link and unlink notifications so teams can see clearly when verification is needed or a connection has been removed.',
      'Cleaned up bank connection messages to make them shorter, clearer, and easier to act on.',
    ],
  },
  {
    version: '1.11.0',
    date: '2026-06-09',
    features: [
      'Added support for VietinBank and OCB connections, giving merchants more options for receiving and tracking bank-transfer payments.',
    ],
    fixes: [
      'Fixed bank names appearing inconsistently in payment and account notifications.',
      'Fixed duplicate account information appearing on some bank detail pages.',
    ],
    improvements: [
      'Simplified bank connection requirements and expanded setup guidance across the dashboard, documentation, and command-line tools.',
      'Supported banks are now presented in a clearer order, making the right connection easier to find.',
      'Improved the admin overview with today’s transaction count and payment volume.',
    ],
  },
  {
    version: '1.10.0',
    date: '2026-06-06',
    features: [
      'Expanded bank connection support — improved setup flows for three additional bank connections, making onboarding faster and easier to complete from the dashboard.',
      'Per-bank virtual account improvements — virtual account setup is now clearer for each supported bank, helping merchants configure payment receiving details with fewer manual checks.',
      'Create QR codes for each connected bank, making it easier to present the right payment QR for each receiving account.',
    ],
    fixes: ['Fixed an issue where some webhook deliveries could not be sent successfully.'],
    improvements: [
      'Improved connection guidance, status messaging, and setup reliability across supported banks.',
      'Refined bank-specific setup details so merchants can review requirements and complete configuration more confidently.',
      'Bank disconnection is now faster, helping merchants remove unused connections with less waiting time.',
    ],
  },
  {
    version: '1.9.4',
    date: '2026-05-22',
    features: [
      'Affiliate program — share your referral link from the dashboard and earn commission when a referred customer completes their first successful plan payment.',
      'Affiliate dashboard — track clicks, successful referrals, available balance, withdrawn amount, and commission history in one place.',
      'Custom referral code — personalize your referral code before sharing your link with customers or partners.',
    ],
    fixes: [],
    improvements: [
      'Referral links now stay connected from the public website through sign-up, making partner attribution smoother for new customers.',
    ],
  },
  {
    version: '1.9.3',
    date: '2026-05-19',
    features: [
      'Webhook statistics — track delivery volume, success rate, and failed deliveries for your configured webhooks in a clearer performance summary.',
    ],
    fixes: [],
    improvements: [
      'Improved webhook insights with more focused success and error indicators, helping teams review delivery health faster.',
      'Refined responsive layouts across webhook views so key metrics, filters, and delivery details remain easy to review on smaller screens.',
    ],
  },
  {
    version: '1.9.2',
    date: '2026-05-17',
    features: [
      'Delivery Log — a new tab on the Webhooks page that shows every production webhook delivery, filterable by bank, endpoint, status, and date range. Each record displays the HTTP response code, response body, and payload that was sent.',
      'Resend failed webhooks directly from the Delivery Log tab without switching tabs.',
    ],
    fixes: [],
    improvements: [
      'Delivery log data is now accessible via API — `GET /v1/client/webhooks/deliveries` supports the same filters as the dashboard.',
    ],
  },
  {
    version: '1.9.1',
    date: '2026-05-17',
    features: [],
    fixes: [],
    improvements: [
      'Notification preferences are now grouped by Payments, Account & Security, Plans & Billing, and System, making it easier to scan and adjust the channels for each notification type.',
      'The notification filter also follows the same grouping and includes bank unlink notifications.',
    ],
  },
  {
    version: '1.9',
    date: '2026-05-16',
    features: [
      'Passkey sign-in — register a passkey (Face ID, fingerprint, or device passkey) and sign in to the dashboard without typing your password. Each account can register one passkey, which can be renamed or deleted from Account Settings.',
      'Term-based pricing — choose 1, 3, 6, or 12 months at checkout. Automatic discounts apply to 6-month terms at 5% and 12-month terms at 10%. Invoices and renewal flows now display the selected term and effective monthly price.',
    ],
    fixes: [],
    improvements: [
      'Renewal invoices automatically use the same term as your last payment, so you keep your discount without extra steps',
      'Invoice list now shows the billing term for each invoice',
      'Plan checkout dialog shows subtotal, discount, and effective monthly price before you confirm',
    ],
  },
  {
    version: '1.8.2',
    date: '2026-05-15',
    features: [],
    fixes: [
      'Upgraded Next.js to latest — addresses multiple security vulnerabilities of high, moderate, and low severity including one upstream React issue. Upgrade is strongly recommended. See the official Next.js release notes for full details.',
    ],
    improvements: [
      'Browser notification permission prompt now uses a non-blocking toast action instead of a modal, so it no longer interrupts the current workflow',
      'Notification permission state is re-evaluated on each dashboard load, ensuring the prompt reappears correctly after a browser data clear or permission reset',
      'Notification click handler now focuses the existing dashboard tab instead of opening a new window when the dashboard is already open',
    ],
  },
  {
    version: '1.8.1',
    date: '2026-05-14',
    features: [
      'Sandbox environment — simulate incoming bank transactions and test webhook integrations without real money. Create payment requests, trigger synthetic transactions, and inspect full delivery logs including HTTP response codes and response bodies.',
    ],
    fixes: [],
    improvements: [],
  },
  {
    version: '1.8',
    date: '2026-05-11',
    features: [
      'WooCommerce payment gateway — accept VND bank transfers on WordPress/WooCommerce stores with a downloadable plugin ZIP containing pre-configured API credentials. Supports both classic shortcode checkout and the WooCommerce Checkout Block. Includes secured IPN callback handling with HMAC-SHA256 signature verification.',
    ],
    fixes: [],
    improvements: [
      'Improved browser notification permission handling and extended notification display duration for better visibility',
      'Simplified realtime connection management with automatic subscription handling per active bank account',
      'Clearer error messaging on the QR payment page when display issues occur',
    ],
  },
  {
    version: '1.7.2',
    date: '2026-05-10',
    features: [
      'Realtime dashboard notifications — receive live bank transaction alerts in the dashboard as soon as new incoming payments are processed',
    ],
    fixes: [],
    improvements: [
      'Optional browser notifications can now be enabled from Account Settings for transaction alerts even when the dashboard tab is in the background',
      'Realtime subscriptions now follow each active bank account automatically, improving coverage for multi-bank merchants',
      'Notification center popup now shows up to 10 recent items instead of 5',
    ],
  },
  {
    version: '1.7.1',
    date: '2026-05-09',
    features: [
      'Per-channel custom templates — configure custom message templates for each notification type (e.g., payment received, refund) independently per channel (Slack, Discord, Lark, Telegram)',
    ],
    fixes: [],
    improvements: [
      'Template editor now toggles between edit and preview mode in one view, replacing the split-panel layout',
      'Discord channel added to the notification type preferences table',
    ],
  },
  {
    version: '1.7',
    date: '2026-05-08',
    features: [
      'Google Sheets integration — connect Google Sheets to create a spreadsheet and sync new bank transactions automatically',
    ],
    fixes: [],
    improvements: [
      'Redesigned payment page bank settings — turn customer bank selection on or off with a single toggle; when off, each payment uses the bank assigned when created',
      'Clearer bank selection rules — customer bank selection now requires at least 2 active bank accounts, preventing confusion when only one bank is available',
      'Improved warning messages on WHMCS and HostBill integration pages — clearer guidance when no active bank is connected, with a direct link to the Banks page',
    ],
  },
  {
    version: '1.6.1',
    date: '2026-05-06',
    features: ['Notification setup wizard — step-by-step guided setup for Telegram, Discord, Lark, and Slack channels'],
    fixes: [],
    improvements: [
      'Updated Telegram integration documentation with streamlined Chat ID setup using @apipay_vn_bot',
      'Improved template format display from Markdown to HTML for Telegram notification templates',
    ],
  },
  {
    version: '1.6',
    date: '2026-05-05',
    features: [
      'Transaction data export — download transaction records in CSV format with flexible date range and filters',
    ],
    fixes: [],
    improvements: [
      'Hourly transaction chart with improved mobile responsiveness and tooltips',
      'Refined date filtering interface across transaction and metrics views',
    ],
  },
  {
    version: '1.5',
    date: '2026-05-04',
    features: [
      'Delivery tracking — track notification delivery status (sent/failed) across all channels: Email, Telegram, Slack, Lark, Discord',
      'Webhook metrics — monitor webhook delivery performance with success and error counts per period',
      'Notification metrics — view total notifications sent per period',
      'Hourly transaction chart — bar chart showing transaction volume and amount by hour for any selected date in Vietnam time',
    ],
    fixes: [],
    improvements: [
      'Replaced status pie chart with hourly transaction bar chart on overview pages for clearer daily breakdown',
      'Improved query performance for webhook delivery data',
      'Clearer delivery status for every notification',
    ],
  },
  {
    version: '1.4',
    date: '2026-04-28',
    features: [
      'Customizable notification templates — configure message templates for each notification channel (Telegram, Slack, Discord, Lark, Email)',
      'Enhanced notification key labels — clearer, more descriptive labels for additional notification event types',
    ],
    fixes: [
      'Improved notification delivery reliability across all channels',
      'Fixed notification rendering for special characters in transaction data',
    ],
    improvements: [
      'Notifications are sent faster',
      'Improved template rendering performance and memory usage',
    ],
  },
  {
    version: '1.3',
    date: '2026-04-23',
    features: [
      'Multi-bank support — manage and use multiple bank accounts for receiving payments',
      'Updated payment page settings — improved bank account management in dashboard',
    ],
    fixes: [],
    improvements: [
      'Enhanced webhook secret signing for improved security and reliability',
      'Optimized plan renewal process and email notifications for expiring plans',
    ],
  },
  {
    version: '1.2',
    date: '2026-04-19',
    features: [
      'GitHub OAuth login — sign in to dashboard with your GitHub account',
      'GitHub account linking — connect your GitHub profile to your ApiPay account',
      'Email batching for transactions — grouped notifications for large transaction windows, reducing email spam',
    ],
    fixes: [
      'Improved bank connection reliability',
      'Fixed UI layout issues on specific mobile browser environments',
      'Resolved webhook delivery retry timing synchronization',
    ],
    improvements: [
      'Refined plan selection interface for a more streamlined experience',
      'Optimized dashboard rendering for high-volume transaction data',
      'Performance improvements for large transaction date ranges',
      'Improve Vietnamese timestamp formatting across email/dashboard',
    ],
  },
  {
    version: '1.1',
    date: '2026-04-14',
    features: [
      'New Discount & Coupon system for subscription plans',
      'Direct coupon application during plan checkout and upgrade',
    ],
    fixes: [
      'Optimized transaction notifications and payment confirmations for ACB bank',
      'Improved bank connection reliability and auto-reconnection behavior',
      'Fixed UI layout issues on specific mobile browser environments',
      'Resolved webhook delivery retry timing synchronization',
    ],
    improvements: [
      'Enhanced transaction matching with advanced metadata filtering',
      'Refined plan selection interface for a more streamlined experience',
      'Optimized dashboard rendering for high-volume transaction data',
    ],
  },
  {
    version: '1.0',
    date: '2026-03-20',
    features: [
      'Initial release of ApiPay payment gateway',
      'Dashboard with banks/transactions/webhooks management',
      'Notification integration via Email, Telegram, Lark, Slack, Discord',
      'Invoice generation system',
      'API Documentation',
      'Custom domain for payment page',
      'WHMCS integration module',
      'HostBill integration module',
    ],
    fixes: [],
    improvements: [],
  },
]);

export const viReleases: ReleaseNote[] = withAnchors([
  {
    version: '1.41.0',
    date: '2026-12-29',
    features: [
      'API key thật giờ cần xác thực hai lớp (2FA) hoặc passkey — khi tạo, thay hoặc xem key thật, và khi tải plugin WooCommerce, WHMCS hoặc HostBill. Nếu bạn chưa có, dashboard hướng dẫn bật 2FA trước, mất khoảng một phút. Key đang dùng vẫn hoạt động bình thường, và key thử nghiệm không bao giờ hỏi mã.',
      'Thu hồi key, ngắt kết nối ngân hàng hoặc bật 2FA giờ cần passkey hoặc 2FA. Nếu bạn chưa có, ApiPay gửi mã 6 chữ số qua email.',
      'Tiền ra ở Tổng quan — khi tài khoản ACB đã bật thông báo tiền ra, trang Tổng quan giờ hiện tổng tiền ra và thêm vào biểu đồ xu hướng. Nếu bạn chỉ nhận tiền, không có gì thay đổi.',
      'Lọc theo tiền vào hoặc tiền ra ở trang Giao dịch, cho các tài khoản đã bật thông báo tiền ra. File xuất cũng theo bộ lọc này.',
      'Metrics API — lấy riêng tiền vào hoặc tiền ra bằng tham số `type`, và đọc `totalOut`, `countOut` trong số liệu tổng quan.',
    ],
    fixes: [],
    improvements: [
      'Bật hoặc tắt ngân hàng không còn hỏi passkey hay 2FA, trên dashboard và qua API.',
      'CLI — `apipay keys:create` và `keys:revoke` dùng được với tài khoản có 2FA, và `--replace` giữ key cũ hoạt động nếu yêu cầu bị từ chối. Cập nhật bằng `npm install -g apipay`.',
      'Tài liệu — thêm nút lên đầu trang cho các trang dài.',
    ],
  },
  {
    version: '1.40.0',
    date: '2026-12-27',
    features: [
      'Thông báo tiền ra cho ACB — ApiPay giờ ghi nhận cả tiền ra khỏi tài khoản ACB. Ở trang Ngân hàng, mở Thao tác của tài khoản và chọn Bật thông báo tiền ra, rồi nhập mã OTP mà ACB gửi cho chủ tài khoản. Bạn nhận email khi có tiền ra, và có thể chọn thêm Telegram, Slack, Lark, Discord hoặc trình duyệt ở dòng Tiền ra (ACB) trong Kênh thông báo. Giao dịch tiền ra hiển thị trong trang Giao dịch với dấu trừ và được tính vào gói của bạn, giống như tiền vào. Số liệu và biểu đồ ở Tổng quan vẫn chỉ tính tiền vào.',
      'Sự kiện webhook `transaction.out` — chọn sự kiện này khi tạo hoặc sửa webhook để nhận giao dịch tiền ra. Hãy kiểm tra sự kiện trong code trước khi đánh dấu đơn hàng đã thanh toán.',
      'Trang khách hàng trong ApiPay Connect — mỗi khách hàng giờ có trang riêng với các ngân hàng đã liên kết, nơi bạn có thể tìm kiếm, bật, tắt hoặc xóa ngân hàng. Bạn cũng có thể xóa khách hàng không còn ngân hàng liên kết.',
      'Giới hạn API key vào máy chủ của bạn — khi API key live chỉ được dùng từ vài IP ổn định, trang API Keys gợi ý chỉ cho phép các IP đó, chỉ với một lần bấm.',
    ],
    fixes: [
      'Vietcombank và TPBank — nếu bạn duyệt liên kết trong ứng dụng ngân hàng muộn hơn, trong vòng 7 ngày kể từ lúc gửi yêu cầu, tài khoản giờ tự kích hoạt và bạn nhận được thông báo.',
      'Tài khoản doanh nghiệp — khi không tìm thấy mã số thuế, bạn có thể tự nhập thông tin công ty lúc đăng ký và trong cài đặt tài khoản.',
      'Tiền chuyển khoản cho một hóa đơn ApiPay đã thanh toán hoặc đã hủy giờ được cộng vào số dư của bạn.',
      'Giao dịch mới hiển thị trực tiếp trở lại sau khi mất kết nối, không cần tải lại trang.',
    ],
    improvements: [
      'Biểu đồ xu hướng giao dịch ở Tổng quan giờ hiển thị mỗi ngày một cột, hoặc mỗi tuần một cột với khoảng thời gian dài, kèm đường trung bình. Ngày không có giao dịch hiển thị là 0.',
      'Dashboard tải nhanh hơn, cuộn mượt hơn, và biểu đồ ở Tổng quan dễ đọc hơn trên điện thoại và máy tính bảng.',
      'ApiPay Connect — link tạo trên dashboard giờ có hiệu lực 3 ngày, và danh sách khách hàng có tìm kiếm và phân trang.',
      'Prompt Vibe Code giờ hướng dẫn AI chạy thử một thanh toán ngay trên máy của bạn trước. Bạn có thể sao chép prompt khi chưa có API key hoặc ngân hàng liên kết.',
      'Ảnh QR của link thanh toán đã trả tiền ngừng hoạt động sau 24 giờ, để không ai trả lại một đơn cũ.',
      'Mật khẩu mới từng xuất hiện trong các vụ lộ dữ liệu công khai không còn được chấp nhận. Mật khẩu hiện tại của bạn vẫn dùng được.',
      'Email ngắn gọn hơn, có giao diện mới và dễ đọc ở chế độ tối. Bạn cũng nhận email khi một ứng dụng AI được kết nối hoặc ngắt kết nối khỏi tài khoản.',
    ],
  },
  {
    version: '1.39.0',
    date: '2026-12-22',
    features: [
      'Cảnh báo sắp hết số dư — khi số dư chỉ còn đủ cho dưới 100 giao dịch, ApiPay báo cho bạn qua email, trên dashboard, trên điện thoại và trong các kênh chat bạn đã kết nối. Các kênh này cũng báo khi dịch vụ tạm dừng vì hết số dư.',
      'Đủ gia hạn kỳ tới — trong tháng cuối của kỳ hạn, form nạp tiền gợi ý số tiền đủ cho kỳ gia hạn tới. Nếu đang bật tự động gia hạn và có số dư nhưng chưa đủ, email nhắc và thanh thông báo gia hạn cho biết cần nạp bao nhiêu, kèm nút nạp ngay.',
    ],
    fixes: [
      'Mã QR nạp tiền hiển thị đúng thời gian còn lại, tối đa 60 phút.',
      'Nếu số dư hết lần nữa trong cùng tháng, bạn vẫn được báo.',
    ],
    improvements: [
      'Tự động gia hạn bằng số dư — nạp tiền trong thời gian gia hạn thì gói được gia hạn ngay, không phải đợi đến sáng hôm sau. Thông báo ghi rõ số tiền đã trừ và số dư còn lại.',
      'Email báo 80% và 100% hạn mức cho biết số dư còn đủ cho bao nhiêu giao dịch, và không còn nhắc nạp tiền khi số dư đủ cho từ 100 giao dịch trở lên.',
    ],
  },
  {
    version: '1.38.0',
    date: '2026-12-22',
    features: [
      'Yêu cầu thanh toán VietinBank — bật Cộng thêm vài đồng khi trùng số tiền trong cài đặt Trang thanh toán để mỗi yêu cầu đang mở có số tiền riêng, ví dụ 399.000đ và 399.001đ.',
    ],
    fixes: [
      'Khi tiền về không kèm nội dung, ApiPay không còn tự chọn giữa các yêu cầu thanh toán cùng số tiền. Yêu cầu chỉ hoàn thành khi đó là yêu cầu duy nhất khớp.',
    ],
    improvements: [
      'Yêu cầu thanh toán VietinBank tạo không kèm ngày hết hạn giờ hết hạn sau 10 phút. Các ngân hàng khác vẫn là 90 ngày.',
    ],
  },
  {
    version: '1.37.0',
    date: '2026-12-14',
    features: [
      'Tổng quan mới — giao dịch gần đây nằm cạnh biểu đồ dòng tiền, và 5 tài khoản hàng đầu hiển thị tỷ trọng giao dịch. Mỗi chỉ số có chú thích ghi rõ khoảng thời gian và giá trị trung bình mỗi giao dịch. Dùng Sắp xếp thẻ để di chuyển, ẩn hoặc hiện lại thẻ, và Làm mới để tải lại. Thẻ hạn mức sử dụng mặc định nằm đầu tiên.',
      'Ẩn số tiền — một nút trên Tổng quan ẩn mọi số tiền và số lượng giao dịch trên dashboard: chỉ số, biểu đồ, số dư, thẻ hạn mức, tài khoản hàng đầu và giao dịch gần đây. Lựa chọn được ghi nhớ trên thiết bị này.',
      'Thanh bên gọn hơn — các trang dùng hằng ngày nằm trên cùng. Tích hợp mở từ Tất cả tích hợp; Gói dịch vụ, sổ sử dụng, hóa đơn và tiếp thị liên kết nằm chung trong Gói & hoá đơn; Công cụ, Trợ giúp & Hỗ trợ và Cài đặt được thu gọn ở cuối.',
      'Ứng dụng di động — chọn sự kiện webhook nhận khi tạo hoặc sửa webhook, và xem sự kiện trên từng thẻ webhook và thẻ lần gửi.',
    ],
    fixes: [
      'Webhook chọn Ngân hàng đã chọn giờ yêu cầu chọn ít nhất một ngân hàng trước khi lưu.',
      'Logo Agribank, VietinBank và HDBank đã hiển thị trên trang thanh toán.',
      'Trên điện thoại, URL và mã webhook dài được xuống dòng trong hộp thoại, Tổng quan dùng được bằng cảm ứng, và gợi ý dán VietQR được ẩn vì không dán được ảnh trên điện thoại.',
      'Live Test giờ ghi Gửi sự kiện thử, và bấm xem một dòng lịch sử sẽ cuộn thẳng tới kết quả.',
      'Nút gạt trong ứng dụng di động không còn bị mất ở chế độ tối.',
    ],
    improvements: [
      'Gói miễn phí — kết nối được tối đa 2 ngân hàng. Tài khoản đã tạm tắt hoặc đang chờ xác nhận vẫn được tính vào 2 ngân hàng này. Các ngân hàng đã liên kết trước thay đổi này vẫn được giữ nguyên, kể cả khi bạn chuyển sang gói miễn phí.',
      'Mỗi người một gói miễn phí — không thể kích hoạt gói miễn phí, hoặc thêm ngân hàng trên gói miễn phí, bằng số điện thoại hay tài khoản ngân hàng đã thuộc về một tài khoản khác đang có gói.',
      'Thanh toán cho ApiPay bằng chuyển khoản — số tiền chuyển khoản tối thiểu là 50.000đ. Khi tiền gói, gia hạn hoặc phí vượt hạn mức thấp hơn mức này, bạn chuyển 50.000đ và phần dư được cộng vào số dư. Thanh toán hoàn toàn bằng số dư thì không bị ảnh hưởng.',
      'Mỗi lần nạp tối đa 300.000.000đ. Link thanh toán tạo qua API, WooCommerce, WHMCS và HostBill từ chối số tiền âm, số lẻ hoặc lớn hơn mức mã QR cho phép.',
      'Tra cứu mã số thuế từ chối ngay mã số thuế sai số kiểm tra, không tính phí.',
    ],
  },
  {
    version: '1.36.0',
    date: '2026-11-28',
    features: [
      'Sự kiện webhook — mỗi webhook giờ có thể chọn những sự kiện muốn nhận. Sự kiện mới `payment_request.completed` được gửi ngay khi một yêu cầu thanh toán được thanh toán xong, kèm thông tin yêu cầu thanh toán và giao dịch tương ứng. Chọn sự kiện ở mục Sự kiện khi thêm hoặc sửa webhook. Webhook mới mặc định nhận `transaction.in`; webhook đã tạo trước đó vẫn nhận `transaction.in` và `transaction.out`. Webhook sandbox cũng hỗ trợ các sự kiện này.',
      'Lịch sử gửi webhook chi tiết hơn — mỗi lần gửi hiển thị sự kiện, thời gian máy chủ của bạn phản hồi, số lần gửi lại và nội dung đã gửi.',
      'Tra cứu tài khoản — kiểm tra tên chủ tài khoản theo ngân hàng và số tài khoản trước khi chuyển tiền, hỗ trợ hơn 50 ngân hàng và ví điện tử qua mạng lưới NAPAS. Vào Sản phẩm > Tra cứu tài khoản trên dashboard, hoặc dùng API. Mỗi lần tra cứu có phí 300đ, dù có tìm thấy tên hay không; nếu tra cứu gặp lỗi thì không tính phí. Bạn cần đồng ý với chính sách tra cứu trước lần tra cứu đầu tiên.',
      'Tra cứu mã số thuế — xem tên và địa chỉ doanh nghiệp theo mã số thuế tại Sản phẩm > Tra cứu mã số thuế, hoặc qua API. Mỗi lần tra cứu có phí 10đ nếu tìm thấy doanh nghiệp và 5đ nếu không tìm thấy.',
      'Kết quả tra cứu gần đây được lưu trên thiết bị của bạn, xem lại không mất phí. Dán ảnh hoặc mã VietQR vào Tra cứu tài khoản để tự điền ngân hàng và số tài khoản. Bấm vào các mẫu có sẵn để xem kết quả thật, hoàn toàn miễn phí.',
      'Giải mã VietQR miễn phí — đọc mã VietQR từ ảnh, camera hoặc đoạn mã dán vào tại qr.apipay.vn để xem ngân hàng, số tài khoản, số tiền, nội dung chuyển khoản và người nhận, đồng thời kiểm tra mã có hợp lệ hay không. Trang tạo QR có thêm các mức tiền gợi ý, hiển thị số tiền bằng chữ và tự điền thông tin từ mã QR bạn dán vào.',
      'Đã hỗ trợ liên kết Agribank. Tài khoản cá nhân và hộ kinh doanh liên kết bằng mã OTP, mã có thể gồm cả chữ cái. Tài khoản cần đăng ký dịch vụ thương mại điện tử với Agribank trước. Tài khoản doanh nghiệp sẽ do đội ngũ ApiPay kích hoạt.',
      'Sổ sử dụng — trang mới trong mục Hóa đơn, thống kê theo từng ngày: giao dịch vào và ra, giao dịch tính phí, webhook gửi thành công và thất bại, thông báo đã gửi, yêu cầu thanh toán đã tạo và đã thanh toán. Bạn có thể xem theo chu kỳ hiện tại hoặc chu kỳ trước, tháng này hoặc tháng trước, hoặc cả năm nay. Thẻ sử dụng cũng cho biết bạn còn bao nhiêu giao dịch và dự kiến khi nào dùng hết.',
      'AI Agent — MCP, Skills và CLI giờ nằm chung trong một trang AI Agent trên thanh bên. Skill ApiPay có thể cài dưới dạng plugin cho Claude Code; MCP server và CLI sẽ hỏi xác nhận trước mọi thao tác làm thay đổi dữ liệu của bạn.',
      'Trang thanh toán — hiển thị thêm số tiền bằng chữ, có đường quét chạy trên mã QR trong lúc chờ thanh toán, và hiện màn hình báo thành công khi đã thanh toán. Nút mở ứng dụng ngân hàng đã trở lại cho VietinBank iPay, BIDV SmartBanking, OCB OMNI, ACB ONE và MB Bank, tự điền sẵn số tiền và nội dung chuyển khoản cho khách.',
    ],
    fixes: [
      'Khi chuyển khoản nạp tiền nhiều hơn số tiền yêu cầu, bạn giờ được cộng đúng số tiền thực nhận.',
      'Khi xóa ngân hàng cần OTP của chủ tài khoản, hệ thống giờ sẽ yêu cầu nhập OTP, và ngân hàng vẫn được liên kết cho đến khi xác nhận xong.',
      'Khi chuyển giữa sandbox và chế độ thật, mọi trang đều được làm mới nên không còn hiển thị nhầm dữ liệu của chế độ kia. Banner sandbox có nút Về chế độ thật, và bạn có thể thoát hướng dẫn sandbox ở bất kỳ bước nào.',
      'Trên điện thoại, số tiền và nội dung chuyển khoản trên trang thanh toán không còn bị xuống dòng, tên cửa hàng dài cũng không còn đè lên nút đổi ngôn ngữ và giao diện.',
      'Bảng rộng không còn làm cả trang dashboard bị cuộn ngang.',
    ],
    improvements: [
      'URL webhook ở chế độ thật phải dùng HTTPS với cổng mặc định 443 khi bạn thêm webhook hoặc đổi URL. Webhook đã tạo trước đó vẫn hoạt động bình thường, webhook sandbox vẫn chấp nhận HTTP. Quy định này cũng áp dụng cho URL nhận thông báo thanh toán của WooCommerce, WHMCS và HostBill.',
      'API key sandbox không dùng được cho Commerce và cài đặt trang thanh toán vì các phần này không có dữ liệu sandbox; API sẽ trả về `live_key_required`. Hãy dùng key live cho các phần này.',
      '`GET /v1/client/metrics/summary` đã được gỡ bỏ; hãy dùng endpoint overview thay thế. Cập nhật CLI lên bản 1.17.1 trở lên để lệnh `apipay metrics:summary` tiếp tục hoạt động.',
      'Dữ liệu giao dịch, yêu cầu thanh toán và ngân hàng của webhook trong API giờ có thêm logo, tên thương hiệu và tên gợi nhớ của ngân hàng.',
      'Trang Yêu cầu thanh toán hiển thị thẻ Liên kết ngân hàng khi bạn chưa liên kết ngân hàng nào, và bạn sẽ nhận một email nhắc sau 3 ngày kể từ khi đăng ký nếu vẫn chưa liên kết.',
      'Link đặt lại mật khẩu, link xác minh email và mã đăng nhập gửi qua email giờ hết hạn sau 5 phút.',
      'Nhập sai mật khẩu nhiều lần, tài khoản đó tạm thời không đăng nhập được trong một thời gian. Mã xác thực 2 bước và mã khôi phục nhập sai cũng bị giới hạn như vậy.',
      'Mọi API giờ có giới hạn tần suất theo IP. Nếu nhận lỗi 429, hãy chờ một chút rồi thử lại.',
    ],
  },
  {
    version: '1.35.0',
    date: '2026-11-16',
    features: [
      'Thiết kế lại trang Tổng quan — trang Tổng quan giờ đọc từ trên xuống: một thẻ tóm tắt tiền vào và số giao dịch trong kỳ và trong hôm nay, biểu đồ giao dịch cạnh biểu đồ Tình trạng webhook (đã gửi, thất bại, đang xử lý), biểu đồ theo giờ, phân bố theo số tiền và theo ngân hàng, và giao dịch gần đây. Chỉ số thông báo đã gửi được bỏ.',
      'Sắp xếp thẻ — nhấn giữ một thẻ bất kỳ trên Tổng quan, hoặc chọn Sắp xếp thẻ trong menu thao tác, rồi kéo các hàng lên xuống hoặc đổi chỗ hai thẻ trong một hàng. Đặt lại để về thứ tự mặc định. Thứ tự được lưu trên trình duyệt này.',
      'Giờ trong bộ lọc ngày — bộ chọn khoảng ngày giờ nhận cả giờ bắt đầu và giờ kết thúc, để bạn xem đúng một khung giờ, ví dụ 08:00 đến 12:00.',
      'Mã khôi phục xác thực 2 bước — khi bật xác thực 2 bước, bạn nhận mười mã khôi phục, mỗi mã dùng một lần. Nếu mất điện thoại, dùng một mã để đăng nhập hoặc tắt xác thực 2 bước; mỗi lần dùng mã bạn sẽ nhận email. Tạo mã mới trong tab Xác thực bằng mã từ ứng dụng xác thực.',
      'Danh sách IP được phép cho API key — trên trang API Keys, thêm tối đa 20 địa chỉ IP hoặc dải IP được dùng API key live của bạn. Lệnh gọi từ IP khác bị từ chối với `ip_not_allowed` và bạn nhận cảnh báo. Danh sách cũng áp dụng cho WooCommerce, WHMCS và HostBill, nên hãy thêm IP máy chủ cửa hàng. Thẻ hiển thị các IP gọi gần đây để bạn thêm bằng một lần bấm. Key sandbox không bị giới hạn, và danh sách được giữ khi bạn đổi key.',
      'Chi tiết lịch sử đăng nhập — mỗi lần đăng nhập giờ hiển thị thiết bị, trình duyệt, địa chỉ IP, thành phố, quốc gia và nhà mạng, kèm nhãn Thiết bị này. Đăng nhập từ ứng dụng di động ApiPay hiển thị là ứng dụng ApiPay.',
      'Linh vật ApiPay có giao diện theo mùa cho Ngày Nhà giáo Việt Nam và Giáng sinh.',
    ],
    fixes: [
      'Khi bật hiệu ứng kính, các nhóm nút chọn như chọn kiểu QR và chọn ngân hàng của webhook giờ hiển thị rõ mục đang chọn.',
      'Cột biểu đồ được bo tròn và không còn giãn thành một khối rộng khi chỉ có một ngân hàng hoặc một cột.',
    ],
    improvements: [
      'Danh sách khách hàng ApiPay Connect cho biết mỗi khách hàng có link đang mở hay không và khi nào hết hạn. Thu hồi link giờ cần xác nhận, và tạo link mới khi còn link đang mở sẽ báo rằng link cũ ngừng hoạt động.',
      'Các danh sách hiển thị nút trang đầu và trang cuối, cả trên điện thoại.',
      'Email tạm dừng gói Free ngắn gọn hơn và cho biết cách kích hoạt lại gói.',
    ],
  },
  {
    version: '1.34.0',
    date: '2026-11-13',
    features: [
      'ApiPay Connect — cho khách hàng của bạn tự liên kết tài khoản ngân hàng nhận tiền, không cần đội kỹ thuật. Mở ApiPay Connect trên trang Ngân hàng, thêm khách hàng và tạo link, rồi gửi link hoặc tải mã QR của link. Khách hàng liên kết ngân hàng trên trang của ApiPay; tài khoản hiện trong danh sách Ngân hàng của bạn với nhãn Khách hàng, và webhook giao dịch cho biết tài khoản thuộc khách hàng nào. Mỗi link chỉ dùng một lần, hiệu lực tối đa 1 ngày, link mới thay thế link trước đó, và bạn có thể thu hồi link của khách hàng bất cứ lúc nào. Dành cho chủ tài khoản ngoài chế độ Sandbox, và có thể dùng qua API.',
      'Mã đăng nhập qua email — đăng nhập bằng mật khẩu trên thiết bị mới giờ cần mã 6 chữ số gửi tới email của bạn, trừ khi bạn dùng ứng dụng xác thực. Sau khi nhập mã, thiết bị đó được tin cậy trong 30 ngày, cho đến khi bạn đăng xuất mọi thiết bị hoặc đổi mật khẩu. Áp dụng cho dashboard, ứng dụng di động và CLI (`apipay login --password`).',
      'Lịch sử đăng nhập — tab Bảo mật giờ gom các phương thức đăng nhập vào một chỗ và liệt kê các lần đăng nhập và đăng nhập thất bại gần đây trên tài khoản, kể cả nhân viên.',
      'Hiệu ứng kính — dashboard và trang thanh toán có giao diện kính trong suốt mới. Trên dashboard, tắt tại Cài đặt > Giao diện > Hiệu ứng kính nếu thấy chậm.',
      'Cập nhật ứng dụng di động — giao diện kính, chế độ tối theo cài đặt điện thoại, và cùng phông chữ với dashboard.',
      'Kiểu QR mới — ảnh QR của mẫu qr_only và trademark dùng chấm tròn và khung bo góc, với biểu tượng ApiPay ở giữa.',
      'Hỗ trợ loa thanh toán VIB — khi VIB từ chối liên kết vì loa thanh toán chưa được đăng ký trên VIB Business, trang liên kết hiển thị các bước khắc phục và mở hướng dẫn VIB.',
    ],
    fixes: [
      'Payment link nạp tiền và mua gói giờ mở trong 60 phút, để giao dịch chuyển đến sau 10 phút vẫn được đối soát.',
      'Đồng hồ đếm ngược trên trang thanh toán giờ hiển thị đúng thời gian còn lại khi payment link hết hạn trong vòng 10 phút.',
    ],
    improvements: [
      'Tìm kiếm ngân hàng hoạt động giống nhau ở mọi nơi: gõ các từ theo thứ tự bất kỳ, có dấu hoặc không dấu, để khớp tên ngân hàng, tên gợi nhớ, số tài khoản, tài khoản ảo hoặc chủ tài khoản (ví dụ "pgbank tuan"). Hộp thoại Tạo QR có ô tìm kiếm khi bạn có hơn 7 tài khoản.',
      'Danh sách Ngân hàng, yêu cầu hỗ trợ và lịch sử hoa hồng tiếp thị liên kết tải theo từng trang, để tài khoản lớn mở nhanh hơn.',
      'Hướng dẫn thiết lập trên Tổng quan có thể ẩn bằng nút Ẩn hướng dẫn.',
      'Phí vượt hạn mức làm số dư âm giờ được cộng vào lần mua gói, đổi gói hoặc gia hạn tiếp theo thành một dòng riêng. Trước đó số dư hiển thị là Dư nợ.',
      'Gói Free: nếu một chu kỳ tháng kết thúc mà không có giao dịch nào, gói Free tạm dừng và các tài khoản ngân hàng bị tắt. Bạn sẽ nhận email; kích hoạt lại gói Free trên dashboard để bật lại ngân hàng.',
      'Xuất giao dịch giờ chỉ thực hiện được trên dashboard. Khi xuất, bạn cần qua bước kiểm tra bảo mật, và nhập mã xác thực hai lớp nếu đã bật. Nhân viên chỉ xuất được tối đa 50.000 giao dịch mỗi lần; hãy chọn khoảng thời gian ngắn hơn nếu cần nhiều hơn.',
      'Đăng xuất mọi thiết bị, đổi hoặc đặt lại mật khẩu, hay bật xác thực hai lớp giờ cũng đăng xuất nhân viên của bạn; nhân viên đăng nhập lại bằng mật khẩu của họ. Thêm nhân viên hoặc đặt mật khẩu cho nhân viên sẽ yêu cầu mã xác thực hai lớp nếu bạn đã bật.',
      'Nhân viên không thể đặt các trường chuyển hướng, plugin hoặc tên miền riêng trên payment link, và không thể hủy payment link tạo từ WooCommerce, WHMCS, HostBill hoặc Commerce. Nhân viên không có quyền xem ngân hàng hoặc payment link sẽ không còn thấy số tài khoản ngân hàng.',
      'Hộp thoại thêm nhân viên được chia thành Thông tin đăng nhập, Thông tin nhân viên và Quyền truy cập, và có nút tạo mật khẩu.',
      'API danh sách ngân hàng khả dụng chỉ trả về ngân hàng Sắp ra mắt và Bảo trì khi bạn truyền `includeUnavailable=true`.',
    ],
  },
  {
    version: '1.33.0',
    date: '2026-11-09',
    features: [
      'Tên gợi nhớ ngân hàng ở mọi nơi — giao dịch, payment link, webhook và ô chọn ngân hàng giờ hiển thị tên gợi nhớ bạn đặt cho từng tài khoản. Tìm kiếm theo tên gợi nhớ hoặc số tài khoản đầy đủ; ô chọn ngân hàng có thêm ô tìm kiếm khi bạn có nhiều tài khoản.',
      'Hướng dẫn thiết lập trên Tổng quan — hướng dẫn ngắn dẫn bạn qua các bước liên kết ngân hàng, tạo webhook, tạo payment link đầu tiên và tạo API key đầu tiên, kèm tiến độ đã hoàn thành.',
      'Cửa hàng (beta) — mục Cửa hàng trở lại thanh bên, nằm trong nhóm Tích hợp và trên trang Tích hợp.',
      'Agribank và HDBank đã có trong danh sách với nhãn Sắp ra mắt. Shinhan được gắn nhãn Bảo trì cho liên kết mới; tài khoản Shinhan đã liên kết vẫn hoạt động bình thường.',
      'Cài đặt Realtime trên dashboard — tùy chọn thông báo mới cho phép bật hoặc tắt thông báo bật lên và tự động làm mới biểu đồ khi có giao dịch. Nên tắt nếu tài khoản của bạn nhận nhiều giao dịch.',
      'Nhập mã xác thực hai lớp dễ hơn — mã từ ứng dụng xác thực được nhập vào sáu ô riêng. Dán mã sẽ điền đủ các ô, và đăng nhập tự gửi khi nhập xong chữ số thứ sáu.',
    ],
    fixes: [
      'Trang thanh toán chỉ hiển thị ngày hết hạn khi payment link hết hạn trong vòng một tuần.',
      'Hộp thoại vai trò giờ cuộn đúng, và tên hoặc email dài không còn tràn khung trên điện thoại.',
      'Đóng lời nhắc bật thông báo trình duyệt giờ ẩn lời nhắc trong 7 ngày.',
    ],
    improvements: [
      'Payment link tạo không kèm ngày hết hạn giờ tự hết hạn sau 90 ngày.',
      'Nội dung payment link phải có ít nhất 2 chữ cái hoặc chữ số để thanh toán được đối soát chính xác.',
      'Thông báo nhận tiền qua Telegram, Slack, Lark và Discord giới hạn 20 tin mỗi phút cho mỗi tài khoản, để tài khoản nhiều giao dịch không làm tràn kênh của bạn. Email tổng hợp vẫn liệt kê đủ mọi giao dịch.',
      'Dashboard giờ chờ tối đa 10 phút trong lúc bạn duyệt liên kết Vietcombank hoặc TPBank trên ứng dụng ngân hàng.',
      'Trang Tích hợp được chia thành hai nhóm: Kết nối & thanh toán và Bán hàng & nền tảng.',
      'Chế độ Sandbox ẩn MCP, Commerce và thẻ hạn mức sử dụng, vì các mục này chỉ dùng cho tài khoản thật.',
      'Link duyệt đăng nhập CLI giờ hết hạn sau 5 phút, và trang duyệt hiển thị thiết bị và mạng đã gửi yêu cầu.',
      'Số điện thoại trong hồ sơ phải là số di động Việt Nam hợp lệ.',
      'Trang Tổng quan tải nhanh hơn với tài khoản có nhiều giao dịch.',
    ],
  },
  {
    version: '1.32.0',
    date: '2026-10-31',
    features: [
      'Duyệt liên kết TPBank trên ứng dụng TPBank — mọi loại tài khoản TPBank giờ kết nối bằng cách duyệt yêu cầu trên ứng dụng TPBank, không cần chờ kích hoạt thủ công. Dashboard chờ bạn duyệt và tự động kích hoạt tài khoản.',
      'Tài khoản cá nhân Vietcombank — liên kết tài khoản cá nhân Vietcombank bằng cách duyệt trên ứng dụng Vietcombank (quét mã QR khi liên kết từ máy tính). Tài khoản cá nhân được cấp số tài khoản ảo; tài khoản doanh nghiệp và hộ kinh doanh vẫn dùng số tài khoản gốc.',
      'Đăng xuất mọi thiết bị — nút mới trong mục Bảo mật kết thúc tất cả phiên đăng nhập của tài khoản cùng lúc. Đổi hoặc đặt lại mật khẩu, hay bật xác thực hai lớp, giờ cũng đăng xuất các phiên hiện có. API key vẫn hoạt động bình thường.',
      'Gia hạn hằng tháng cho gói Miễn phí và Trả theo lượt — mỗi lần hạn mức tháng được làm mới, bạn nhận hóa đơn gia hạn 0đ và email kèm ngày làm mới tiếp theo.',
      'Hướng dẫn liên kết ngân hàng — form thêm ngân hàng có thẻ mở hướng dẫn liên kết từng bước của ngân hàng đã chọn, theo ngôn ngữ của bạn.',
      'Cập nhật ứng dụng di động — chọn khoảng ngày và bộ lọc cho giao dịch và payment link, logo ngân hàng, liên kết ngân hàng ngay trong ứng dụng (gồm duyệt trên ứng dụng TPBank và Vietcombank), cùng giao diện mới với cài đặt được nhóm gọn gàng.',
    ],
    fixes: [
      'Chu kỳ sử dụng hằng tháng giờ luôn làm mới vào ngày bắt đầu gói, không còn lùi thêm một ngày mỗi tháng; chu kỳ cuối của gói trả phí kết thúc đúng ngày hết hạn.',
      'Gói Trả theo lượt không còn bị gán ngày hết hạn, nên dịch vụ không bị tạm dừng khi hết kỳ.',
      'Ứng dụng di động: giao dịch đang chờ và chưa khớp không còn hiển thị là Thất bại; ngân hàng đang chờ duyệt trên ứng dụng không còn bị báo là đã liên kết.',
      'Loa thanh toán: nút Dừng hoạt động lại với mọi phiên, và link trực tiếp của phiên đã dừng không còn hiển thị mã QR hay giao dịch.',
    ],
    improvements: [
      'Webhook, API key, kênh thông báo, Google Sheets, tải plugin và payment link giờ yêu cầu ít nhất một tài khoản ngân hàng đang hoạt động; trước đó các trang này hiển thị lời nhắc thêm ngân hàng. Bạn vẫn có thể tắt hoặc xóa webhook hiện có bất cứ lúc nào.',
      'Tải plugin WooCommerce, WHMCS hoặc HostBill yêu cầu xác nhận thêm vì gói tải về chứa secret key của bạn. Chỉ chủ tài khoản mới tải được từ dashboard.',
      'Secret của API key được ẩn trong danh sách và chỉ hiển thị sau khi bạn xác nhận Hiện.',
      'Gửi lại webhook thủ công giờ kèm header Idempotency-Key và ApiPay-Delivery-Id giống lần gửi tự động, để máy chủ của bạn loại trùng.',
      'URL webhook chứa tên đăng nhập hoặc mật khẩu (ví dụ https://user:pass@example.com) không còn được chấp nhận.',
      'Chuyển sang gói khác giờ mặc định bắt đầu chu kỳ sử dụng mới với đầy đủ hạn mức. Gia hạn gói hiện tại vẫn giữ chu kỳ đang dùng.',
      'Link trực tiếp của loa thanh toán dùng mã dài hơn, khó đoán hơn. Bắt đầu phiên mới để nhận link mới.',
      'Giao dịch vượt mức của gói Miễn phí giờ là 380đ mỗi giao dịch. Giao dịch vượt mức của gói trả phí vẫn là 350đ.',
      'Tài khoản TPBank đang hoạt động không thể xóa từ dashboard; hãy tắt tài khoản, hoặc liên hệ hỗ trợ để gỡ bỏ.',
    ],
  },
  {
    version: '1.31.0',
    date: '2026-10-13',
    features: [
      'Mở app ngân hàng từ trang thanh toán — trên điện thoại, khách bấm chọn ngân hàng và app ngân hàng mở ra với số tài khoản, số tiền và nội dung chuyển khoản đã điền sẵn. Hỗ trợ BIDV, ACB, VietinBank, OCB, MB Bank, VPBank và Sacombank. Các link này cũng có qua API (Danh sách app ngân hàng và Tạo link mở app ngân hàng) cho trang thanh toán riêng của bạn.',
      'Tài khoản doanh nghiệp VIB giờ kết nối trực tuyến, không cần kích hoạt thủ công.',
      'Cài đặt loa thanh toán — điều chỉnh tốc độ, âm lượng, thời gian chờ trước khi đọc, chọn đọc tên ngân hàng trước, và nghe thử giọng đọc với số tiền bất kỳ trước khi bắt đầu.',
      'Chia sẻ QR ngân hàng — chia sẻ hoặc tải ảnh QR của tài khoản ngân hàng đã liên kết ngay trong dashboard.',
    ],
    fixes: [
      'Thông báo thời gian thực, Live Test và nhật ký hoạt động giờ hiển thị tên ngân hàng thay vì mã ngân hàng, và loa thanh toán đọc lại lời giới thiệu ngân hàng.',
      'Hóa đơn gia hạn của gói hạn mức không còn tính lại phần sử dụng vượt mức đã trừ vào số dư.',
    ],
    improvements: [
      'Thẻ gói hiện tại hiển thị chi tiết gói và số ngày hoặc số tháng còn lại; thẻ sử dụng hiển thị số giao dịch đã dùng và còn lại với màu sắc rõ ràng. Thẻ hóa đơn gần đây có bố cục gọn hơn.',
      'Giao dịch, payment link và tài khoản ngân hàng hiển thị thông báo rõ ràng kèm nút Thử lại khi không tải được; các danh sách trong dashboard dùng chung kiểu phân trang với 10 dòng mỗi trang.',
      'URL webhook phải trỏ đến máy chủ của bạn; địa chỉ của ApiPay không còn được chấp nhận làm đích webhook.',
      'Giao diện Halloween theo mùa cho linh vật ApiPay.',
    ],
  },
  {
    version: '1.30.0',
    date: '2026-10-02',
    features: [
      'Tên gợi nhớ ngân hàng — đặt tên gợi nhớ cho mỗi tài khoản ngân hàng đã liên kết để dễ phân biệt. Tên gợi nhớ là tùy chọn khi thêm ngân hàng và có thể đổi hoặc xóa từ menu của dòng ngân hàng. Chỉ hiển thị trong dashboard của bạn; khách hàng không bao giờ thấy.',
    ],
    fixes: [],
    improvements: [],
  },
  {
    version: '1.29.0',
    date: '2026-09-30',
    features: [
      'Cửa hàng và nhân viên (Beta) — nhóm tài khoản nhận tiền theo từng cửa hàng và mời nhân viên tham gia. Mỗi nhân viên đăng nhập bằng email và mật khẩu riêng, chỉ thấy những cửa hàng bạn phân công, nên người ở cửa hàng này không thấy giao dịch của cửa hàng khác.',
      'Phân quyền tùy chỉnh — cấp cho nhân viên đúng những gì họ cần bằng một nhóm quyền dùng lại được: xem hoặc xuất giao dịch; xem, tạo hoặc hủy yêu cầu thanh toán; xem hóa đơn bán hàng, tài khoản ngân hàng và webhook. Bạn có thể bắt đầu với Người xem, Thu ngân hoặc mẫu thiết lập sẵn cho Quản lý cửa hàng, Kế toán và Nhân viên.',
      'Nhật ký hoạt động — xem lại các lần nhân viên đăng nhập, thay đổi quyền truy cập, phân công tài khoản nhận tiền và cập nhật nhóm quyền tại một nơi.',
      'Nhân viên dùng ứng dụng di động — nhân viên đăng nhập vào ứng dụng ApiPay bằng email và mật khẩu riêng, chọn cửa hàng và chỉ dùng những tính năng được cấp quyền.',
      'Xác minh thêm cho thao tác nhạy cảm — sau lần đầu thiết lập passkey hoặc xác thực hai lớp, bạn cần xác minh khi xem, tạo hoặc thu hồi API key và khi bật hoặc tắt tài khoản ngân hàng. Tài khoản chưa từng thiết lập phương thức nào vẫn có thể tiếp tục mà không cần xác minh.',
      'Quản lý tài khoản nhận tiền theo cửa hàng — thêm tài khoản ngân hàng vào cửa hàng, chuyển sang cửa hàng khác hoặc để ở trạng thái chưa phân bất cứ lúc nào. Mỗi tài khoản nhận tiền thuộc tối đa một cửa hàng.',
    ],
    fixes: [],
    improvements: [
      'Thẻ Bắt đầu mới trên dashboard hướng dẫn bạn các bước đầu tiên: kết nối ngân hàng, tạo cửa hàng và mời nhân viên.',
      'Commerce nay nằm trong mục Tích hợp trên thanh bên, cùng với các tích hợp khác.',
      'Trạng thái trống rõ ràng hơn trên dashboard và nhật ký gửi webhook gọn gàng hơn giúp bạn biết cần làm gì tiếp theo.',
      'Email về yêu cầu hỗ trợ dễ đọc hơn nhờ bố cục rõ ràng và nhất quán.',
    ],
  },
  {
    version: '1.28.0',
    date: '2026-09-27',
    features: [
      'Hỗ trợ ngân hàng TPBank — kết nối tài khoản cá nhân, doanh nghiệp hoặc hộ kinh doanh TPBank để nhận chuyển khoản tự động và webhook giao dịch thời gian thực. Mọi loại tài khoản TPBank được kích hoạt thủ công.',
    ],
    fixes: [],
    improvements: [],
  },
  {
    version: '1.27.0',
    date: '2026-09-22',
    features: [
      'Tổng tiền nhận trong ngày trong thông báo — biến mới {{data.todayTotal}} cho mẫu thông báo tùy chỉnh (Slack, Discord, Telegram, Lark, in-app và email) hiển thị tổng số tiền đã nhận trong ngày trên tất cả ngân hàng, theo giờ Việt Nam.',
      'Bộ lọc nhanh Hôm qua — bộ chọn khoảng ngày đã có thêm Hôm qua trên dashboard, giao dịch, yêu cầu thanh toán, hóa đơn, nhật ký kiểm toán và chat admin.',
    ],
    fixes: [
      'Bộ lọc ngày nay theo ngày lịch Việt Nam — dateFrom và dateTo của yêu cầu thanh toán, lịch sử webhook và metrics được hiểu theo Asia/Ho_Chi_Minh (UTC+7) thay vì UTC, không còn bỏ sót giao dịch nhận từ 0h đến 7h sáng giờ Việt Nam.',
    ],
    improvements: [
      'Các kênh thông báo định dạng số tiền theo VND (ví dụ 100.000 ₫) trong Slack, Discord, Telegram và Lark.',
    ],
  },
  {
    version: '1.26.0',
    date: '2026-09-20',
    features: [
      'Hỗ trợ ngân hàng MSB — kết nối tài khoản doanh nghiệp, hộ kinh doanh hoặc cá nhân MSB để nhận chuyển khoản tự động và webhook giao dịch thời gian thực. Kết nối MSB được kích hoạt thủ công.',
      'Thanh toán gói bằng số dư — dùng số dư trả trước khi thanh toán và chỉ chuyển khoản phần còn lại qua ngân hàng. Số dư cũng có thể tự động gia hạn gói.',
      'Quản lý gửi webhook — tìm kiếm theo mã tham chiếu, nội dung, số VA hoặc ngân hàng, và gửi lại một lần gửi thất bại ngay trong nhật ký gửi.',
    ],
    fixes: [],
    improvements: [
      'Gói theo số ngân hàng kết nối cũ đã chấm dứt từ 15/09/2026. Giá trị chưa sử dụng được cộng vào số dư ApiPay hoặc hoàn về tài khoản ngân hàng theo yêu cầu. Dashboard hiển thị thông báo kèm liên kết.',
      'Nhắc gia hạn gói — email được gửi trước 3, 2 và 1 ngày khi gói hết hạn, kèm nhắc nhở sau khi hết hạn.',
      'Xử lý vượt hạn mức rõ ràng hơn — được phép vượt tối đa 100 giao dịch/tháng. Email cảnh báo tại mốc 50 và 100 giao dịch vượt, kèm bản tóm tắt mỗi ngày.',
      'Kết nối ngân hàng được tạm dừng thay vì bị xóa khi gói hết hạn hoặc hết số dư. Gia hạn hoặc nạp thêm số dư để tiếp tục mà không cần kết nối lại.',
      'Gói tùy chỉnh cho doanh nghiệp — gói hạn mức riêng, sản lượng lớn trên 500.000 giao dịch/tháng, có thể yêu cầu riêng.',
      'Đăng ký nay có bước xác minh bổ sung để ngăn tài khoản giả tự động.',
      'Cải thiện kết nối và tên hiển thị cho tài khoản hộ kinh doanh VPBank.',
    ],
  },
  {
    version: '1.25.0',
    date: '2026-09-10',
    features: [
      'Gói hạn mức giao dịch — bảng giá mới tính theo số giao dịch thành công mỗi tháng. Bắt đầu với gói miễn phí (60 giao dịch/tháng) hoặc chọn gói trả phí từ 200 đến 500.000 giao dịch/tháng. Xem giới hạn hiện tại trong mục Gói dịch vụ.',
      'Gói miễn phí — kích hoạt miễn phí tại Dashboard → Cài đặt → Đăng ký. Giao dịch vượt hạn mức là 350 VND/giao dịch trừ từ số dư trả trước. Gói trả phí dùng đơn giá của gói đó, dịch vụ không bị gián đoạn khi vượt hạn mức.',
    ],
    fixes: [],
    improvements: [
      'Giá niêm yết là số tiền thanh toán thực tế (đã bao gồm thuế VAT). Theo dõi hạn mức đã dùng và số dư trả trước ngay trên trang Đăng ký.',
      'Gói theo số tài khoản ngân hàng cũ vẫn dùng được đến hết hạn và không tự gia hạn. Bạn có thể chuyển sang gói hạn mức ngay; giá trị còn lại được trừ vào gói mới, phần dư cộng vào số dư trả trước.',
    ],
  },
  {
    version: '1.24.0',
    date: '2026-09-07',
    features: [
      'Khách hàng Commerce & Gửi hóa đơn — quản lý danh bạ khách hàng trên dashboard, API và MCP: tự động lưu khi khách thanh toán, tìm kiếm, xem lịch sử giao dịch và hóa đơn, tạo yêu cầu và gửi link thanh toán VietQR trực tiếp qua email cho khách.',
    ],
    fixes: [],
    improvements: [
      'Email yêu cầu thanh toán gửi cho khách hàng thể hiện rõ trạng thái yêu cầu thanh toán VietQR và ghi chú miễn trừ hóa đơn GTGT.',
    ],
  },
  {
    version: '1.23.0',
    date: '2026-09-07',
    features: [
      'Quản lý hóa đơn Commerce — xem hóa đơn thanh toán Commerce trên dashboard và qua API: liệt kê, tìm kiếm, xem chi tiết kèm dòng sản phẩm, tải PDF hóa đơn và cập nhật thông tin người mua (họ tên, email, mã số thuế, địa chỉ) khi cần.',
      'Xóa mức giá — xóa vĩnh viễn mức giá trên dashboard, qua API hoặc MCP. Chỉ mức giá chưa dùng mới xóa được; mức giá đã có thanh toán phải lưu trữ thay vì xóa.',
    ],
    fixes: [],
    improvements: [
      'Ghi chú VAT trên hóa đơn — hóa đơn nay hiển thị ghi chú VAT trên dashboard và các màn hình quản trị hóa đơn.',
    ],
  },
  {
    version: '1.22.0',
    date: '2026-09-06',
    features: [],
    fixes: [],
    improvements: [
      'Gói dùng thử 72 giờ đã ngừng. Tài khoản mới chọn gói trả phí tại Bảng giá. Tài khoản đang dùng thử được chuyển về trạng thái chưa có gói.',
    ],
  },
  {
    version: '1.21.0',
    date: '2026-09-06',
    features: [
      'Link thanh toán Commerce dùng lại được — sao chép một URL từ mức giá rồi chia sẻ. Mỗi khách mở link nhận QR riêng. Lưu trữ mức giá thì link tạm dừng.',
      'Thu thập thông tin người mua trên trang thanh toán — họ tên và email trước khi hiện QR, mã số thuế và địa chỉ tùy chọn. Sau khi thanh toán, PDF biên lai được gửi tới email người mua.',
      'Ảnh sản phẩm Commerce — tải PNG, JPEG hoặc WebP trên dashboard; hiện trên trang thanh toán, bấm để xem lớn.',
    ],
    fixes: [],
    improvements: [
      'Mỗi lượt thanh toán Commerce có nội dung chuyển khoản riêng, hai khách trả cùng số tiền không còn bị ghi nhận nhầm đơn.',
    ],
  },
  {
    version: '1.20.0',
    date: '2026-09-04',
    features: [
      'Commerce — tạo sản phẩm và mức giá trên dashboard hoặc API, rồi mở link thanh toán từ mức giá. Số tiền được ghi vào link một lần, nên sửa sản phẩm hoặc mức giá sau đó không đổi link khách đang mở.',
      'MCP Commerce — liệt kê, tạo và cập nhật sản phẩm, mức giá từ AI assistant, và tạo thanh toán từ price id.',
    ],
    fixes: [],
    improvements: ['Bạn có thể gửi tin tiếp theo trên ticket hỗ trợ đang mở, không cần đợi ticket đóng.'],
  },
  {
    version: '1.19.1',
    date: '2026-08-23',
    features: [
      'Hỗ trợ tài khoản doanh nghiệp và hộ kinh doanh VPBank (VPB) — liên kết tài khoản DN và HKD VPBank để nhận chuyển khoản tự động, webhook thời gian thực và quy trình kích hoạt thủ công nhanh chóng. Tài khoản cá nhân vẫn kết nối trực tuyến như trước.',
    ],
    fixes: [],
    improvements: [],
  },
  {
    version: '1.19.0',
    date: '2026-08-23',
    features: [
      'Live Test — mô phỏng giao dịch thật qua tài khoản ngân hàng đã kết nối và webhook thật của bạn, không cần tiền thật. Kiểm tra toàn bộ luồng — payload, chữ ký và quá trình gửi — trước khi chạy chính thức.',
    ],
    fixes: [],
    improvements: [
      'Thời gian giao dịch trong thông báo đẩy trình duyệt nay hiển thị theo giờ Việt Nam (GMT+7).',
      'Xử lý thanh toán qua ngân hàng ổn định hơn — giảm nguy cơ bỏ lỡ giao dịch khi có gián đoạn dịch vụ.',
      'Loa Thanh Toán (Ting) — thông báo giọng nói trực tiếp mượt mà hơn với lịch sử phiên đáng tin cậy hơn.',
      'Hướng dẫn kết nối ngân hàng rõ ràng hơn — biểu mẫu kết nối nay giải thích khi nào ApiPay cấp số tài khoản ảo (VA) và cách chuyển khoản vào đúng số VA được đối soát tự động.',
    ],
  },
  {
    version: '1.18.0',
    date: '2026-08-14',
    features: [
      'Hỗ trợ ngân hàng Vietcombank (VCB) — liên kết tài khoản doanh nghiệp và hộ kinh doanh Vietcombank để nhận chuyển khoản tự động, webhook thời gian thực và quy trình kích hoạt thủ công nhanh chóng.',
    ],
    fixes: [],
    improvements: [
      'Trải nghiệm chọn ngân hàng — tự động chọn loại tài khoản hợp lệ đầu tiên khi người dùng chọn ngân hàng có danh sách loại tài khoản giới hạn.',
    ],
  },
  {
    version: '1.17.0',
    date: '2026-08-13',
    features: [
      'Sandbox Mode — môi trường thử nghiệm riêng biệt để dùng thử ApiPay trước khi chạy thật. API key thử, tài khoản ngân hàng ảo và payment request thử giúp bạn chạy toàn bộ luồng tích hợp mà không cần tiền thật và không ảnh hưởng dữ liệu live.',
    ],
    fixes: [],
    improvements: [
      'Webhook sandbox hoạt động như production — payload giống hệt, thêm cờ sandbox để handler phân biệt sự kiện test với sự kiện thật.',
      'Công cụ dọn dẹp — xóa lịch sử sandbox hoặc reset toàn bộ môi trường sandbox bất cứ lúc nào, không ảnh hưởng dữ liệu live.',
    ],
  },
  {
    version: '1.16.0',
    date: '2026-08-09',
    features: [
      'Thông báo đẩy qua trình duyệt — nhận cảnh báo tức thì qua trình duyệt cho khoản thanh toán mới, phản hồi phiếu hỗ trợ và hoạt động tài khoản. Không cần giữ dashboard luôn mở — thông báo đến theo thời gian thực, ngay cả khi bạn đang ở tab khác.',
      'Tổng quan danh mục ngân hàng — một khu vực mới trên dashboard hiển thị số liệu tổng hợp từ tất cả ngân hàng đã liên kết, bao gồm trạng thái đối soát và tóm tắt giao dịch trong cùng một nơi.',
      'Phản hồi phiếu hỗ trợ phong phú hơn — tin nhắn trả lời trong phiếu hỗ trợ nay hỗ trợ định dạng Markdown, đoạn mã code và xem trước ảnh trong nội dung đính kèm. Giao tiếp với đội ngũ chúng tôi rõ ràng hơn bao giờ hết.',
      'Thống kê tài khoản dùng thử — tài khoản dùng thử mới nhận được báo cáo sử dụng ngân hàng hàng tháng, giúp bạn đánh giá nền tảng với cái nhìn đầy đủ về hoạt động thử nghiệm.',
    ],
    fixes: [],
    improvements: [
      'Dashboard nhanh hơn — số liệu và bảng dữ liệu nay được phân trang, giúp dashboard luôn mượt mà ngay cả với khối lượng giao dịch và tài khoản ngân hàng lớn.',
      'Quy trình xóa tài khoản mượt mà hơn — quá trình đóng tài khoản nay kiểm tra kỹ hơn các ngân hàng liên kết và gói đăng ký, với thông báo lỗi rõ ràng hơn khi có việc cần bạn xử lý trước.',
      'Xử lý sandbox nền — giao dịch thử nghiệm trong sandbox nay chạy bất đồng bộ với cập nhật trạng thái trực tiếp, mang lại trải nghiệm thử nghiệm giống với môi trường thực tế.',
    ],
  },
  {
    version: '1.15.0',
    date: '2026-08-02',
    features: [
      'VAT trên gói dịch vụ & hóa đơn — VAT được tính và hiển thị khi thanh toán gói, trên hóa đơn và trong xác nhận mua. Hóa đơn hiển thị giá gốc kèm gạch ngang khi có VAT áp dụng, và ghi chú thuế thay đổi theo hồ sơ thanh toán của bạn.',
      'Hệ thống phiếu hỗ trợ — gửi phiếu hỗ trợ trực tiếp từ dashboard, theo dõi trạng thái và trả lời các cuộc hội thoại đang diễn ra. Có thể truy cập từ thanh menu, trang Trợ giúp và nút hỗ trợ nổi.',
      'Xóa tài khoản — xóa tài khoản ApiPay trực tiếp từ phần Cài đặt tài khoản. Hệ thống kiểm tra điều kiện và hướng dẫn bạn qua các bước xác nhận.',
      'Gói mới: TITAN & INFINITY — hai gói cao cấp nhất dành cho doanh nghiệp có nhu cầu giao dịch lớn. Tất cả các gói hiện có (PRO, TEAM, BUSINESS, ELITE) đã được cập nhật giá mới. Gói BASIC khuyến mãi cũng có sẵn cho khách hàng mới đủ điều kiện.',
      'Gia hạn sớm — gia hạn gói trước khi đến kỳ gia hạn chính thức. Banner trên dashboard hiển thị rõ ràng khi có thể gia hạn sớm.',
    ],
    fixes: [
      'Thông báo trả lời hỗ trợ rõ ràng hơn — tin nhắn trả lời trong phiếu hỗ trợ nay trực tiếp và dễ hiểu hơn ở cả tiếng Anh và tiếng Việt.',
    ],
    improvements: [
      'Đổi gói thông minh hơn — khoản tín dụng nay tính đến nhiều hóa đơn và mức sử dụng theo tỷ lệ khi đổi gói, kèm ghi chú rõ về điều gì xảy ra với thời gian chưa dùng khi hạ cấp gói.',
      'Làm mới phông chữ dashboard — chuyển từ IBM Plex Mono sang IBM Plex Sans để dễ đọc hơn. Space Grotesk có sẵn làm phông chữ tiêu đề tùy chọn.',
      'Thanh toán rõ ràng hơn — modal mua gói nay hiển thị giá gốc kèm gạch ngang khi có giảm giá hoặc VAT, và ghi chú thuế chỉ xuất hiện khi phù hợp.',
      'Gửi webhook ổn định hơn — payload webhook xử lý được nhiều kiểu dữ liệu hơn, và bản xem trước thông báo được rút gọn ở độ dài dễ đọc hơn.',
    ],
  },
  {
    version: '1.14.0',
    date: '2026-07-21',
    features: [
      'Loa Thanh Toán (Ting) — nghe thông báo bằng giọng nói theo thời gian thực ngay khi khách hàng hoàn tất thanh toán. Nắm bắt mọi giao dịch mà không cần nhìn màn hình — lý tưởng cho quầy bán hàng và không gian làm việc chung.',
      'Hỗ trợ giọng đọc đa dạng — Loa Thanh Toán phát âm tiếng Việt với các giọng đọc rõ ràng, tự nhiên, được tối ưu cho số tiền, tên ngân hàng và nội dung giao dịch.',
    ],
    fixes: [],
    improvements: [
      'Đổi gói thông minh hơn — khi đổi gói giữa chu kỳ, thời gian còn lại của gói hiện tại được tính vào gói mới, bạn chỉ trả tiền cho những gì đã sử dụng.',
      'Xử lý giao dịch nhanh và ổn định hơn — thanh toán và webhook được gửi nhanh hơn, ít bị bỏ lỡ sự kiện vào giờ cao điểm.',
      'Gửi lại webhook phản hồi nhanh hơn — các lần gửi webhook thất bại được thử lại nhanh chóng, giúp tích hợp của bạn luôn đồng bộ với ít thời gian chờ hơn.',
    ],
  },
  {
    version: '1.13.0',
    date: '2026-07-10',
    features: [
      'Trang trạng thái hệ thống công khai — xem tình trạng hoạt động realtime của các dịch vụ ApiPay bất cứ lúc nào, gồm API, tài liệu, website, dashboard, trang thanh toán và cổng VietQR.',
      'Tổng quan độ ổn định dịch vụ — theo dõi uptime trong 1, 30 và 365 ngày gần nhất, kèm timeline hoạt động 24 giờ cho từng dịch vụ.',
      'Lịch bảo trì — xem bảo trì đang diễn ra và sắp tới, cùng lịch sử các đợt bảo trì đã công bố.',
    ],
    fixes: [],
    improvements: [
      'Trang trạng thái được gắn trong footer website công khai, giúp truy cập nhanh khi cần hỗ trợ hoặc lập kế hoạch tích hợp.',
      'Hướng dẫn tài khoản ảo (VA) rõ hơn khi ngân hàng cấp số VA để nhận chuyển khoản và thông báo thanh toán.',
      'Gửi webhook ổn định hơn, giảm nguy cơ nhận trùng sự kiện thanh toán cho cùng một giao dịch.',
      'Trải nghiệm kết nối ngân hàng trong gói dùng thử mượt hơn, với thông báo bước tiếp theo rõ ràng hơn khi ngân hàng cần xử lý.',
      'Bảo mật tài khoản tốt hơn với xác minh email trong luồng đăng ký và khôi phục tài khoản.',
      'Thông báo về số lượng ngân hàng được kết nối rõ hơn khi nâng cấp hoặc đổi gói, giúp đội ngũ biết gói của mình hỗ trợ bao nhiêu kết nối.',
      'Biểu mẫu liên hệ, đăng ký nhận tin và góp ý trên website được bảo vệ tốt hơn trước spam tự động, vẫn dễ dùng cho khách hàng thật.',
      'Trải nghiệm đọc blog tốt hơn với xem ảnh phóng to trên trang bài viết.',
    ],
  },
  {
    version: '1.12.3',
    date: '2026-06-29',
    features: [
      'Dùng thử miễn phí 72 giờ — khách hàng mới đủ điều kiện có thể kích hoạt gói dùng thử trực tiếp từ trang Bảng giá để trải nghiệm ApiPay trước khi chọn gói trả phí. Mỗi tài khoản được dùng thử một lần.',
      'Xác nhận điều khoản dùng thử — đọc và đồng ý với chính sách dùng thử trước khi kích hoạt.',
      'Phạm vi kết nối ngân hàng khi dùng thử — trong thời gian dùng thử, kết nối một tài khoản cá nhân tại MB, BIDV hoặc VPBank.',
    ],
    fixes: [],
    improvements: [
      'Thiết kế lại trang Bảng giá với mục dùng thử riêng, hiển thị cùng các gói trả phí.',
      'Cảnh báo trên dashboard và nhãn trạng thái khi ngân hàng cần kết nối lại sau khi nâng cấp từ gói dùng thử — xóa ngân hàng và thêm lại để sử dụng đầy đủ.',
      'Ngân hàng cần kết nối lại sẽ không xuất hiện trong yêu cầu thanh toán, webhook và thiết lập tích hợp cho đến khi được kết nối lại.',
      'Email thông báo khi gói dùng thử kết thúc, kèm hướng dẫn các bước tiếp theo.',
      'Đổi tên mục điều hướng từ "Gói dịch vụ" thành "Bảng giá" để truy cập gói và thanh toán rõ ràng hơn.',
      'Cải thiện kiểm tra địa chỉ khi hoàn tất hồ sơ thanh toán trước khi mua gói hoặc kích hoạt dùng thử.',
    ],
  },
  {
    version: '1.12.2',
    date: '2026-06-24',
    features: [
      'Tích hợp kênh hỗ trợ trực tuyến qua Telegram và Zalo ngay tại trang Trợ giúp và thanh menu điều hướng, giúp khách hàng liên hệ nhanh chóng khi cần hỗ trợ.',
      'Đồng bộ nhận diện thương hiệu ngân hàng trên toàn bộ trang quản trị — hiển thị logo vuông sắc nét kèm tên viết tắt ngân hàng trong danh sách giao dịch, bảng quản trị và chi tiết yêu cầu thanh toán.',
    ],
    fixes: [],
    improvements: [
      'Tối ưu hóa giao diện kết nối ngân hàng với bố cục tinh gọn và hiển thị trạng thái trực quan hơn, mang lại trải nghiệm liên kết tài khoản mượt mà.',
    ],
  },
  {
    version: '1.12.1',
    date: '2026-06-16',
    features: [
      'Bổ sung kết nối Shinhan và Co-opBank, giúp merchant có thêm lựa chọn nhận và theo dõi thanh toán chuyển khoản.',
    ],
    fixes: [],
    improvements: [],
  },
  {
    version: '1.12.0',
    date: '2026-06-14',
    features: [
      'Bổ sung kết nối VIB, VietinBank, Sacombank, VPBank và PGBank, mở rộng lựa chọn nhận thanh toán chuyển khoản tự động cho doanh nghiệp.',
      'Mở rộng lựa chọn kết nối cho tài khoản cá nhân, doanh nghiệp và hộ kinh doanh, tùy theo loại tài khoản được từng ngân hàng hỗ trợ.',
    ],
    fixes: [
      'Cải thiện độ chính xác khi nhận diện ngân hàng, giúp giao dịch tiền vào được ghi nhận đúng tài khoản đã kết nối ổn định hơn.',
    ],
    improvements: [
      'Làm rõ quy trình kết nối với yêu cầu thông tin, hướng dẫn xác thực và trạng thái riêng cho từng ngân hàng được hỗ trợ.',
      'Cập nhật thời gian xử lý giao dịch dự kiến khoảng 1–2 giây trong điều kiện ngân hàng và đường truyền ổn định.',
      'Mở rộng tài liệu API ngân hàng và webhook với luồng kết nối hiện tại, loại tài khoản được hỗ trợ và ví dụ tích hợp.',
    ],
  },
  {
    version: '1.11.1',
    date: '2026-06-10',
    features: [
      'Bổ sung bước xác thực cho tài khoản ngân hàng doanh nghiệp, giúp công ty hoàn tất kết nối ngân hàng đúng quy trình và dễ theo dõi hơn.',
    ],
    fixes: [],
    improvements: [
      'Cải thiện thông báo khi liên kết và hủy liên kết ngân hàng, giúp người dùng biết rõ khi nào cần nhập mã xác thực hoặc khi kết nối đã được gỡ thành công.',
      'Tinh chỉnh nội dung thông báo kết nối ngân hàng để ngắn gọn, rõ ý và dễ thao tác hơn.',
    ],
  },
  {
    version: '1.11.0',
    date: '2026-06-09',
    features: [
      'Bổ sung kết nối VietinBank và OCB, giúp merchant có thêm lựa chọn nhận và theo dõi thanh toán chuyển khoản.',
    ],
    fixes: [
      'Sửa lỗi tên ngân hàng hiển thị không nhất quán trong thông báo thanh toán và tài khoản.',
      'Sửa lỗi thông tin tài khoản bị hiển thị trùng trên một số trang chi tiết ngân hàng.',
    ],
    improvements: [
      'Đơn giản hóa yêu cầu kết nối ngân hàng và bổ sung hướng dẫn thiết lập trên dashboard, tài liệu và công cụ dòng lệnh.',
      'Danh sách ngân hàng được sắp xếp rõ ràng hơn, giúp tìm kết nối phù hợp nhanh hơn.',
      'Cải thiện trang tổng quan quản trị với số giao dịch và tổng giá trị thanh toán trong ngày.',
    ],
  },
  {
    version: '1.10.0',
    date: '2026-06-06',
    features: [
      'Mở rộng hỗ trợ kết nối ngân hàng — cải thiện luồng thiết lập cho ba kết nối ngân hàng mới, giúp onboarding nhanh hơn và dễ hoàn tất ngay trên dashboard.',
      'Cải thiện tài khoản ảo theo từng ngân hàng — phần thiết lập tài khoản ảo nay rõ ràng hơn cho từng ngân hàng được hỗ trợ, giúp merchant cấu hình thông tin nhận thanh toán với ít bước kiểm tra thủ công hơn.',
      'Tạo mã QR cho từng ngân hàng đã kết nối, giúp hiển thị đúng mã QR thanh toán cho từng tài khoản nhận tiền.',
    ],
    fixes: ['Sửa lỗi một số webhook không gửi được thành công.'],
    improvements: [
      'Cải thiện hướng dẫn kết nối, thông báo trạng thái và độ ổn định khi thiết lập trên các ngân hàng được hỗ trợ.',
      'Tinh chỉnh thông tin thiết lập theo từng ngân hàng để merchant dễ xem yêu cầu và hoàn tất cấu hình tự tin hơn.',
      'Ngắt kết nối ngân hàng nhanh hơn, giúp merchant gỡ các kết nối không còn dùng với ít thời gian chờ hơn.',
    ],
  },
  {
    version: '1.9.4',
    date: '2026-05-22',
    features: [
      'Chương trình giới thiệu — chia sẻ link giới thiệu trong dashboard và nhận hoa hồng khi khách được giới thiệu thanh toán gói đầu tiên thành công.',
      'Trang giới thiệu riêng — theo dõi lượt nhấp, số khách giới thiệu thành công, số dư có thể rút, số tiền đã rút và lịch sử hoa hồng ở cùng một nơi.',
      'Mã giới thiệu tùy chỉnh — đổi mã giới thiệu theo tên thương hiệu hoặc tên cá nhân trước khi chia sẻ link.',
    ],
    fixes: [],
    improvements: [
      'Link giới thiệu nay được giữ liền mạch từ website công khai đến bước đăng ký, giúp ghi nhận đối tác giới thiệu rõ ràng hơn.',
      'Cải thiện quy trình theo dõi và hỗ trợ hoa hồng, giúp việc đối soát khi cần rõ ràng hơn.',
    ],
  },
  {
    version: '1.9.3',
    date: '2026-05-19',
    features: [
      'Thống kê webhook — theo dõi tổng lượt gửi, tỷ lệ thành công và các lần gửi thất bại của webhook đã cấu hình trong một phần tổng quan rõ ràng hơn.',
    ],
    fixes: [],
    improvements: [
      'Cải thiện phần phân tích webhook với các chỉ số thành công và lỗi tập trung hơn, giúp đội ngũ đánh giá tình trạng gửi nhanh hơn.',
      'Tinh chỉnh giao diện responsive cho các màn hình webhook, giúp chỉ số, bộ lọc và chi tiết gửi vẫn dễ xem trên thiết bị có màn hình nhỏ.',
    ],
  },
  {
    version: '1.9.2',
    date: '2026-05-17',
    features: [
      'Tab **Lịch sử gửi** trên trang Webhooks — xem lại mọi lần gửi webhook trên production, có thể lọc theo ngân hàng, endpoint, hướng giao dịch, trạng thái và khoảng ngày. Mỗi bản ghi hiển thị mã phản hồi HTTP, nội dung phản hồi và payload đã gửi.',
      'Gửi lại webhook thất bại ngay trong Lịch sử gửi, không cần rời khỏi trang.',
    ],
    fixes: [],
    improvements: [
      'Có thể truy vấn lịch sử gửi webhook qua API — `GET /v1/client/webhooks/deliveries` hỗ trợ cùng các bộ lọc như trên dashboard.',
    ],
  },
  {
    version: '1.9.1',
    date: '2026-05-17',
    features: [],
    fixes: [],
    improvements: [
      'Cài đặt thông báo nay được gom theo nhóm Thanh toán, Tài khoản & bảo mật, Gói dịch vụ & hóa đơn và Hệ thống, dễ nhìn hơn khi chọn kênh nhận cho từng loại thông báo.',
      'Bộ lọc trong trang thông báo cũng dùng cùng cách nhóm và đã bổ sung loại thông báo hủy liên kết ngân hàng.',
    ],
  },
  {
    version: '1.9',
    date: '2026-05-16',
    features: [
      'Đăng nhập bằng passkey — đăng ký passkey (Face ID, vân tay hoặc passkey trên thiết bị) rồi đăng nhập dashboard mà không cần nhập mật khẩu. Mỗi tài khoản đăng ký được 1 passkey, có thể đổi tên hoặc xóa trong Cài đặt tài khoản.',
      'Bảng giá theo kỳ hạn — chọn kỳ hạn 1, 3, 6 hoặc 12 tháng khi thanh toán. Giảm giá tự động áp dụng cho kỳ hạn 6 tháng ở mức 5% và 12 tháng ở mức 10%. Hóa đơn và luồng gia hạn nay hiển thị kỳ hạn đã chọn và giá tương đương mỗi tháng.',
    ],
    fixes: [],
    improvements: [
      'Hóa đơn gia hạn tự động dùng kỳ hạn giống lần thanh toán trước, bạn không cần chọn lại để giữ giảm giá',
      'Danh sách hóa đơn nay hiển thị kỳ hạn của từng hóa đơn',
      'Dialog thanh toán gói hiển thị tạm tính, giảm giá và giá tương đương mỗi tháng trước khi xác nhận',
    ],
  },
  {
    version: '1.8.2',
    date: '2026-05-15',
    features: [],
    fixes: [
      'Nâng cấp Next.js lên bản mới nhất — vá nhiều lỗ hổng bảo mật mức cao, trung bình và thấp, bao gồm một lỗi từ React upstream. Khuyến nghị cập nhật ngay. Xem ghi chú phát hành chính thức của Next.js để biết chi tiết đầy đủ.',
    ],
    improvements: [
      'Yêu cầu quyền thông báo trình duyệt nay hiển thị dưới dạng toast action không chặn, không còn làm gián đoạn luồng làm việc hiện tại',
      'Trạng thái quyền thông báo được kiểm tra lại mỗi lần tải dashboard, đảm bảo prompt xuất hiện lại đúng sau khi xóa dữ liệu trình duyệt hoặc đặt lại quyền',
      'Khi nhấn vào thông báo, dashboard đang mở sẽ được focus thay vì mở tab mới',
    ],
  },
  {
    version: '1.8.1',
    date: '2026-05-14',
    features: [
      'Sandbox — tạo giao dịch tiền vào thử và kiểm tra webhook mà không cần tiền thật. Bạn có thể tạo payment request, trigger giao dịch thử, xem log gửi với mã phản hồi HTTP và nội dung phản hồi.',
    ],
    fixes: [],
    improvements: [],
  },
  {
    version: '1.8',
    date: '2026-05-11',
    features: [
      'Cổng thanh toán WooCommerce — nhận chuyển khoản VND trên WordPress/WooCommerce bằng file ZIP plugin có sẵn API credentials. Hỗ trợ classic shortcode checkout và WooCommerce Checkout Block. Callback IPN được bảo vệ bằng chữ ký HMAC-SHA256.',
    ],
    fixes: [],
    improvements: [
      'Cải thiện cách xin quyền thông báo trình duyệt và tăng thời gian hiển thị thông báo',
      'Đơn giản hóa kết nối realtime, tự theo dõi từng tài khoản ngân hàng đang hoạt động',
      'Thông báo lỗi rõ hơn trên trang thanh toán QR khi có lỗi hiển thị',
    ],
  },
  {
    version: '1.7.2',
    date: '2026-05-10',
    features: [
      'Thông báo realtime trên dashboard — nhận cảnh báo giao dịch ngân hàng ngay khi có tiền vào hoặc tiền ra',
    ],
    fixes: [],
    improvements: [
      'Có thể bật thông báo trình duyệt trong Cài đặt tài khoản để nhận cảnh báo cả khi tab dashboard đang ở nền',
      'Realtime subscription tự theo dõi từng tài khoản ngân hàng đang hoạt động, tốt hơn cho merchant dùng nhiều ngân hàng',
      'Popup trung tâm thông báo hiển thị tối đa 10 mục gần nhất thay vì 5',
    ],
  },
  {
    version: '1.7.1',
    date: '2026-05-09',
    features: [
      'Mẫu tùy chỉnh theo kênh — đặt mẫu tin nhắn riêng cho từng loại thông báo như nhận thanh toán hoặc hoàn tiền trên Slack, Discord, Lark và Telegram',
    ],
    fixes: [],
    improvements: [
      'Trình chỉnh sửa mẫu chuyển giữa chế độ sửa và xem trước trong cùng một màn hình',
      'Thêm Discord vào bảng tùy chọn thông báo theo loại',
    ],
  },
  {
    version: '1.7',
    date: '2026-05-08',
    features: ['Tích hợp Google Sheets — kết nối Google Sheets, tạo bảng và tự đồng bộ giao dịch ngân hàng mới'],
    fixes: [],
    improvements: [
      'Thiết kế lại cài đặt ngân hàng trên trang thanh toán: bật/tắt việc khách chọn ngân hàng bằng một công tắc',
      'Quy tắc chọn ngân hàng rõ hơn: cần ít nhất 2 tài khoản hoạt động mới cho phép khách chọn ngân hàng',
      'Cảnh báo trên trang tích hợp WHMCS và HostBill rõ hơn khi chưa kết nối ngân hàng',
    ],
  },
  {
    version: '1.6.1',
    date: '2026-05-06',
    features: ['Trình hướng dẫn thông báo — thiết lập Telegram, Discord, Lark và Slack từng bước'],
    fixes: [],
    improvements: [
      'Cập nhật tài liệu Telegram với cách lấy Chat ID đơn giản qua @apipay_vn_bot',
      'Hiển thị mẫu Telegram theo HTML thay vì Markdown',
    ],
  },
  {
    version: '1.6',
    date: '2026-05-05',
    features: ['Xuất dữ liệu giao dịch — tải giao dịch dạng CSV theo khoảng thời gian và bộ lọc'],
    fixes: [],
    improvements: [
      'Biểu đồ giao dịch theo giờ hiển thị tốt hơn trên di động, kèm tooltip rõ hơn',
      'Tinh chỉnh bộ lọc ngày ở trang giao dịch và chỉ số',
    ],
  },
  {
    version: '1.5',
    date: '2026-05-04',
    features: [
      'Theo dõi gửi thông báo — xem trạng thái thành công/thất bại trên Email, Telegram, Slack, Lark và Discord',
      'Chỉ số webhook — theo dõi số lần gửi thành công và lỗi theo kỳ',
      'Chỉ số thông báo — xem tổng số thông báo đã gửi theo kỳ',
      'Biểu đồ giao dịch theo giờ — xem số lượng và số tiền giao dịch theo từng giờ Việt Nam',
    ],
    fixes: [],
    improvements: [
      'Thay biểu đồ tròn trạng thái bằng biểu đồ cột giao dịch theo giờ trên trang tổng quan',
      'Tăng tốc truy vấn dữ liệu gửi webhook',
      'Theo dõi trạng thái gửi của từng thông báo rõ ràng hơn',
    ],
  },
  {
    version: '1.4',
    date: '2026-04-28',
    features: [
      'Mẫu thông báo tùy chỉnh — đặt mẫu tin nhắn cho từng kênh Telegram, Slack, Discord, Lark và Email',
      'Nhãn thông báo rõ hơn cho các loại sự kiện mới',
    ],
    fixes: ['Gửi thông báo ổn định hơn trên tất cả kênh', 'Sửa lỗi hiển thị ký tự đặc biệt trong dữ liệu giao dịch'],
    improvements: ['Thông báo được gửi nhanh hơn', 'Render mẫu nhanh hơn và dùng ít bộ nhớ hơn'],
  },
  {
    version: '1.3',
    date: '2026-04-23',
    features: [
      'Hỗ trợ nhiều ngân hàng — quản lý và dùng nhiều tài khoản ngân hàng để nhận thanh toán',
      'Cập nhật cài đặt trang thanh toán — quản lý tài khoản ngân hàng dễ hơn trên dashboard',
    ],
    fixes: [],
    improvements: [
      'Tăng bảo mật và độ ổn định của chữ ký webhook',
      'Tối ưu luồng gia hạn gói và email nhắc gói sắp hết hạn',
    ],
  },
  {
    version: '1.2',
    date: '2026-04-19',
    features: [
      'Đăng nhập bằng GitHub OAuth — dùng tài khoản GitHub để vào dashboard',
      'Liên kết tài khoản GitHub — kết nối hồ sơ GitHub với tài khoản ApiPay',
      'Gửi email theo lô cho giao dịch — gom thông báo trong cùng khoảng thời gian để giảm spam email',
    ],
    fixes: [
      'Kết nối ngân hàng ổn định hơn',
      'Sửa lỗi hiển thị giao diện trên một số trình duyệt di động',
      'Sửa lỗi đồng bộ thời gian gửi lại webhook',
    ],
    improvements: [
      'Tinh chỉnh giao diện chọn gói để dễ thao tác hơn',
      'Trang tổng quan tải nhanh hơn với dữ liệu giao dịch lớn',
      'Tăng hiệu năng khi xem khoảng thời gian giao dịch lớn',
      'Định dạng thời gian tiếng Việt tốt hơn trên email và dashboard',
    ],
  },
  {
    version: '1.1',
    date: '2026-04-14',
    features: [
      'Hệ thống mã giảm giá (Coupon) mới cho các gói dịch vụ',
      'Áp dụng mã giảm giá trực tiếp khi thanh toán hoặc gia hạn gói',
    ],
    fixes: [
      'Kết nối ngân hàng ổn định hơn và tự kết nối lại',
      'Sửa lỗi hiển thị giao diện trên một số trình duyệt di động',
      'Sửa lỗi đồng bộ thời gian gửi lại webhook',
    ],
    improvements: [
      'Tối ưu thông báo giao dịch và xác nhận thanh toán cho ACB',
      'Khớp giao dịch tốt hơn với bộ lọc metadata nâng cao',
      'Tinh chỉnh giao diện chọn gói để dễ thao tác hơn',
      'Trang tổng quan tải nhanh hơn với dữ liệu giao dịch lớn',
    ],
  },
  {
    version: '1.0',
    date: '2026-03-20',
    features: [
      'Ra mắt cổng thanh toán ApiPay',
      'Dashboard quản lý giao dịch, ngân hàng và webhook',
      'Tích hợp thông báo qua Email, Telegram, Lark, Slack, Discord',
      'Tên miền riêng cho trang thanh toán',
      'Hệ thống tạo hóa đơn',
      'Tài liệu API',
      'Module tích hợp WHMCS',
      'Module tích hợp HostBill',
    ],
    fixes: [],
    improvements: [],
  },
]);
