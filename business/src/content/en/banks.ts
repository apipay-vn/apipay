import type {AccountFlow, AccountType, Bank, FlowStep, LinkMode} from '../../data/banks';

export const banks = {
  title: 'Bank linking',
  subtitle: 'Pick a bank to see the linking flow for each account type.',
  search: {
    placeholder: 'Search bank, BIN, or keyword...',
    empty: 'No matching bank found.',
  },
  glossary: {
    title: 'Glossary',
    subtitle: 'Abbreviations used throughout these guides.',
  },
  list: {
    title: 'Banks',
    searchPlaceholder: 'Quick find a bank...',
    switchLabel: 'Switch bank',
  },
  card: {
    cta: 'View guide',
  },
  detail: {
    back: 'All banks',
    bin: 'BIN',
    filter: 'Account type',
    settlementTitle: 'Settlement',
    settlementSubtitle:
      'ApiPay issues a virtual account (VA) for some banks; the rest settle to the origin account number.',
    settlementMethod: 'Settles via',
    settlementVa: 'Virtual Account (VA)',
    settlementOrigin: 'Origin account',
    flowsTitle: 'Linking flow',
    flowsSubtitle: 'High-level steps. Actual actions happen in the ApiPay dashboard.',
    notesTitle: 'Notes',
    attachmentsTitle: 'Attachments',
    attachmentsSubtitle: 'Forms and guides from the bank, in Vietnamese.',
    attachmentsDownload: 'Download',
    notSupported: 'This account type is not supported',
    linkCta: 'Add bank',
    linkHint: 'Open my.apipay.vn → Banks → Add bank',
  },
};

const DASHBOARD_STEP: FlowStep = {
  title: 'Open the ApiPay Dashboard',
  body: 'Sign in at my.apipay.vn, then go to Banks → Add bank.',
};

const OTP_STEPS: FlowStep[] = [
  DASHBOARD_STEP,
  {
    title: 'Select bank and account type',
    body: 'Choose the bank, then the account type you want to link (Personal / Household / Business).',
  },
  {
    title: 'Enter account details',
    body: 'Fill in your account number and the related details shown on screen. You can also add an optional memo name (Tên gợi nhớ) to recognize the account later.',
  },
  {
    title: 'Confirm OTP',
    body: 'Enter the OTP your bank sends to your device to confirm the link.',
  },
  {
    title: 'Done',
    body: 'The account becomes Active and is ready to receive funds.',
  },
];

const MANUAL_STEPS: FlowStep[] = [
  DASHBOARD_STEP,
  {
    title: 'Select bank and account type',
    body: 'Choose the bank and the account type you want to link.',
  },
  {
    title: 'Submit an activation request',
    body: 'The dashboard shows “Yêu cầu kích hoạt” (Activation requested). ApiPay picks it up and processes it.',
  },
  {
    title: 'ApiPay activates',
    body: 'ApiPay completes activation once the request is received. Create a support ticket or contact support@apipay.vn if it stays pending.',
  },
  {
    title: 'Done',
    body: 'The account becomes Active and is ready to receive funds.',
  },
];

const APP_STEPS: FlowStep[] = [
  DASHBOARD_STEP,
  {
    title: 'Select bank and account type',
    body: 'Choose the bank and the account type you want to link.',
  },
  {
    title: 'Enter account details',
    body: 'Fill in your account number and the related details shown on screen.',
  },
  {
    title: 'Approve in your bank app',
    body: 'The dashboard shows a link or QR code. Open your bank app and confirm the link request.',
  },
  {
    title: 'Done',
    body: 'The dashboard updates once the bank confirms. The account becomes Active and is ready to receive funds.',
  },
];

const FLOWS: Record<LinkMode, AccountFlow> = {
  otp: {steps: OTP_STEPS},
  instant: {steps: OTP_STEPS.filter(step => !step.title.includes('OTP'))},
  manual: {steps: MANUAL_STEPS},
  app: {steps: APP_STEPS},
};

export function getFlow(mode: LinkMode): AccountFlow {
  return FLOWS[mode];
}

const TPBANK_VA_NOTE = 'Customers transfer to the origin account number. No virtual account (VA) is created.';
const TPBANK_REMOVE_NOTE = 'An active TPBank account cannot be removed from the dashboard; turn the bank off or contact support.';

const AGRIBANK_ECOMMERCE_NOTE =
  'The account must be registered for e-commerce. Accounts already verified at a branch can register online; accounts opened online must register at a branch.';

const COMING_SOON_NOTE = 'A detailed guide is coming soon. Contact support@apipay.vn for help linking this bank.';

const ACB_VA_NOTE =
  'Submit QF-36 and QF-37 to ACB only if you want to receive money through an identifier account (VA). Linking the original account needs no form.';
const MB_VOLUME_NOTE =
  'Accounts with many transactions a day should be dedicated collection accounts (opened or converted at MB), so no transaction is missed.';
const MSB_REFERRAL_NOTE =
  'Do not edit the referral code when linking.';
const MSB_ONCE_NOTE =
  'Each account can only be linked once. It cannot be linked again after unlinking, or if it is already linked elsewhere.';
const OCB_CONTRACT_NOTES = [
  'Business and household accounts sign a contract with OCB before ApiPay activates the account.',
  'Processing usually takes 2–3 days.',
];
const PENDING_NOTE =
  'After you submit, the dashboard may show the account as pending while ApiPay activates it.';
const VIB_SPEAKER_NOTE =
  'Register for the payment speaker on VIB Business before linking, or VIB will refuse to create the VA.';
const VIETINBANK_CONTENT_NOTE =
  'Transactions into VietinBank accounts carry no transfer content, so they cannot be matched by content.';
const VIETCOMBANK_APP_NOTES = [
  'Scan the QR code or tap “Open Vietcombank” on the dashboard, then approve the request in the Vietcombank app.',
  'After approval, ApiPay issues a virtual account (VA) number for this account.',
];
const VIETCOMBANK_CONTRACT_NOTES = [
  'Prepare: entity name, original Vietcombank account number, tax code, address, legal representative and their phone number.',
  'Vietcombank signs a VCB OneQR service contract with you, then ApiPay activates the account.',
  'Processing usually takes 5–6 days.',
];
const VPBANK_VA_NOTES = [
  'VA linking: give VPBank the representative’s ID card and level 2 VNeID, the business registration, the company charter and 5 photos of the office to get an MCC code.',
  'With the MCC code, submit the 3 MerchantQR forms from the Attachments section. VPBank issues a Merchant ID (MID) and Terminal ID (TID); send both to support@apipay.vn.',
  'VA processing usually takes 5–7 days.',
];

export const BANK_NOTES: Record<string, Partial<Record<AccountType, string[]>>> = {
  acb: {household: [ACB_VA_NOTE], business: [ACB_VA_NOTE]},
  agribank: {
    personal: [AGRIBANK_ECOMMERCE_NOTE],
    household: [AGRIBANK_ECOMMERCE_NOTE],
    business: [
      AGRIBANK_ECOMMERCE_NOTE,
      'Businesses must submit Form 01 (see Attachments) at an Agribank branch before linking, and tell the bank officer they use the speaker of Công ty cổ phần Công nghệ HENO, the company behind Tingee. No branch visit is needed if it was already submitted.',
      'The account links at once, with no OTP. ApiPay issues a virtual account (VA) after linking.',
    ],
  },
  bidv: {
    business: [
      'Ask your BIDV officer for the form to register collection via identifier accounts, under Official Letter 23553 dated 26/06/2026.',
      'Processing usually takes 3–5 days.',
    ],
  },
  hdbank: {business: [COMING_SOON_NOTE]},
  mb: {household: [MB_VOLUME_NOTE], business: [MB_VOLUME_NOTE]},
  msb: {
    personal: [MSB_REFERRAL_NOTE, MSB_ONCE_NOTE],
    household: [MSB_REFERRAL_NOTE, MSB_ONCE_NOTE],
    business: [
      'Businesses must register for MSB Merchant at an MSB branch, through the linking partner Tingee (CTCP Công nghệ HENO). MSB takes 1–3 working days.',
      MSB_REFERRAL_NOTE,
      MSB_ONCE_NOTE,
      PENDING_NOTE,
    ],
  },
  ocb: {household: OCB_CONTRACT_NOTES, business: OCB_CONTRACT_NOTES},
  sacombank: {
    household: ['Household linking uses the same self-serve flow as a personal account.'],
  },
  tpbank: {
    personal: [TPBANK_VA_NOTE, TPBANK_REMOVE_NOTE],
    household: [TPBANK_VA_NOTE, TPBANK_REMOVE_NOTE],
    business: [TPBANK_VA_NOTE, TPBANK_REMOVE_NOTE],
  },
  vib: {
    personal: [VIB_SPEAKER_NOTE],
    household: [VIB_SPEAKER_NOTE],
    business: [
      'Businesses must contact support@apipay.vn for setup before linking.',
      VIB_SPEAKER_NOTE,
    ],
  },
  vietcombank: {
    personal: VIETCOMBANK_APP_NOTES,
    household: [
      'Sync the household business account with the VCB Digibank app before linking.',
      ...VIETCOMBANK_APP_NOTES,
    ],
    business: VIETCOMBANK_CONTRACT_NOTES,
  },
  vietinbank: {
    personal: [VIETINBANK_CONTENT_NOTE],
    household: [VIETINBANK_CONTENT_NOTE],
    business: [
      VIETINBANK_CONTENT_NOTE,
      'Ask your VietinBank officer to sign the contract and provide forms BM01a, BM01b and BM01 + BM02.',
      'Processing usually takes 3–5 days.',
    ],
  },
  vpbank: {
    business: [
      'Original account linking works with VPBank NeoBiz only. NeoBiz Plus cannot be linked.',
      'You need a digital signature USB token registered with VPBank NeoBiz, plugged in for the whole approval.',
      'NeoBiz accounts registered before July 2025 must also register digital signature authentication with forms MB05 and MB31.',
      ...VPBANK_VA_NOTES,
    ],
  },
};

export function getNotes(bank: Bank, accountType: AccountType): string[] {
  return BANK_NOTES[bank.slug]?.[accountType] ?? [];
}
