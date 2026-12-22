export type AccountType = 'personal' | 'household' | 'business';
export type LinkMode = 'otp' | 'instant' | 'manual' | 'app';
export type Locale = 'vi' | 'en';

export const ACCOUNT_TYPES: Record<AccountType, {short: string; vi: string; en: string; glossary: string}> = {
	personal: {short: 'CN', vi: 'Cá Nhân', en: 'Personal', glossary: 'TKCN'},
	household: {short: 'HKD', vi: 'Hộ Kinh Doanh', en: 'Household', glossary: 'HKD'},
	business: {short: 'DN', vi: 'Doanh Nghiệp', en: 'Business', glossary: 'TKDN'},
};

export const ACCOUNT_TYPE_KEYS: AccountType[] = ['personal', 'household', 'business'];

export const MODE_TAGS: Record<LinkMode, {vi: string; en: string; slug: string}> = {
	otp: {vi: 'Tự thao tác', en: 'Self-serve', slug: 'self-serve'},
	instant: {vi: 'Tự thao tác', en: 'Self-serve', slug: 'self-serve'},
	manual: {vi: 'Kích hoạt thủ công', en: 'Manual activation', slug: 'manual'},
	app: {vi: 'Duyệt trên app ngân hàng', en: 'Bank app approval', slug: 'bank-app'},
};

export interface FlowStep {
	title: string;
	body?: string;
}

export interface AttachmentInfo {
	title: Record<Locale, string>;
	kind: 'pdf' | 'doc' | 'docx';
	href: string;
}

export interface AccountFlow {
	steps: FlowStep[];
	notes?: string[];
}

export interface Bank {
	slug: string;
	code: string;
	bin: string;
	name: string;
	fullName: string;
	searchNames: string[];
	accountTypes: AccountType[];
	modes: Partial<Record<AccountType, LinkMode>>;
}

/**
 * Banks where ApiPay issues a virtual account (VA) on link.
 * Mirrors the bank policy used by the ApiPay dashboard: these BINs get a
 * provider-generated VA. So do Agribank and Vietcombank personal and household
 * accounts; Vietcombank business settles to the origin account number.
 */
export const VA_BANK_BINS = [
	'970422', // MB Bank
	'970418', // BIDV
	'970448', // OCB
	'970441', // VIB
	'970432', // VPBank
	'970403', // Sacombank
	'970424', // Shinhan
];

export function generatesVa(bankBin: string, accountType?: AccountType): boolean {
	if (bankBin === '970405') return true;
	if (bankBin === '970436') return accountType === 'personal' || accountType === 'household';
	return VA_BANK_BINS.includes(bankBin);
}

export const BANKS: Bank[] = [
	{
		slug: 'acb',
		code: 'ACB',
		bin: '970416',
		name: 'ACB',
		fullName: 'Ngân hàng TMCP Á Châu',
		searchNames: ['acb', 'á châu'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'otp', household: 'otp', business: 'otp'},
	},
	{
		slug: 'bidv',
		code: 'BIDV',
		bin: '970418',
		name: 'BIDV',
		fullName: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam',
		searchNames: ['bidv', 'đầu tư phát triển'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'otp', household: 'otp', business: 'manual'},
	},
	{
		slug: 'coopbank',
		code: 'COOPBANK',
		bin: '970446',
		name: 'Co-opBank',
		fullName: 'Ngân hàng Hợp tác xã Việt Nam',
		searchNames: ['coopbank', 'hợp tác xã', 'co-opbank'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'otp', household: 'otp', business: 'otp'},
	},
	{
		slug: 'ocb',
		code: 'OCB',
		bin: '970448',
		name: 'OCB',
		fullName: 'Ngân hàng TMCP Phương Đông',
		searchNames: ['ocb', 'phương đông'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'otp', household: 'manual', business: 'manual'},
	},
	{
		slug: 'pgbank',
		code: 'PGB',
		bin: '970430',
		name: 'PGBank',
		fullName: 'Ngân hàng TMCP Thương mại Cổ phần Petrolimex',
		searchNames: ['pgbank', 'petrolimex'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'otp', household: 'otp', business: 'otp'},
	},
	{
		slug: 'sacombank',
		code: 'STB',
		bin: '970403',
		name: 'Sacombank',
		fullName: 'Ngân hàng TMCP Sài Gòn Thương Tín',
		searchNames: ['sacombank', 'sài gòn thương tín'],
		accountTypes: ['personal', 'household'],
		modes: {personal: 'otp', household: 'otp'},
	},
	{
		slug: 'shinhan',
		code: 'SHBVN',
		bin: '970424',
		name: 'Shinhan',
		fullName: 'Ngân hàng TMCP Shinhan Việt Nam',
		searchNames: ['shinhan', 'shbvn'],
		accountTypes: ['business'],
		modes: {business: 'manual'},
	},
	{
		slug: 'vietcombank',
		code: 'VCB',
		bin: '970436',
		name: 'Vietcombank',
		fullName: 'Ngân hàng TMCP Ngoại Thương Việt Nam',
		searchNames: ['vietcombank', 'vcb', 'ngoại thương'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'app', household: 'app', business: 'manual'},
	},
	{
		slug: 'vietinbank',
		code: 'ICB',
		bin: '970415',
		name: 'VietinBank',
		fullName: 'Ngân hàng TMCP Công thương Việt Nam',
		searchNames: ['vietinbank', 'vtb', 'icb', 'công thương việt nam'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'otp', household: 'otp', business: 'manual'},
	},
	{
		slug: 'vpbank',
		code: 'VPB',
		bin: '970432',
		name: 'VPBank',
		fullName: 'Ngân hàng TMCP Việt Nam Thịnh Vượng',
		searchNames: ['vpbank', 'thịnh vượng'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'otp', household: 'otp', business: 'manual'},
	},
	{
		slug: 'mb',
		code: 'MB',
		bin: '970422',
		name: 'MB Bank',
		fullName: 'Ngân hàng TMCP Quân đội',
		searchNames: ['mb', 'mb bank', 'mbbank', 'quân đội'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'otp', household: 'otp', business: 'otp'},
	},
	{
		slug: 'msb',
		code: 'MSB',
		bin: '970426',
		name: 'MSB',
		fullName: 'Ngân hàng TMCP Hàng Hải Việt Nam',
		searchNames: ['msb', 'hàng hải', 'msb merchant', 'merchant app'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'manual', household: 'manual', business: 'manual'},
	},
	{
		slug: 'tpbank',
		code: 'TPB',
		bin: '970423',
		name: 'TPBank',
		fullName: 'Ngân hàng TMCP Tiên Phong',
		searchNames: ['tpbank', 'tiên phong', 'tpbank connect'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'app', household: 'app', business: 'app'},
	},
	{
		slug: 'vib',
		code: 'VIB',
		bin: '970441',
		name: 'VIB',
		fullName: 'Ngân hàng TMCP Quốc tế Việt Nam',
		searchNames: ['vib', 'quốc tế việt nam'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'otp', household: 'otp', business: 'otp'},
	},
	{
		slug: 'agribank',
		code: 'VBA',
		bin: '970405',
		name: 'Agribank',
		fullName: 'Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam',
		searchNames: ['agribank', 'nông nghiệp', 'phát triển nông thôn'],
		accountTypes: ['personal', 'household', 'business'],
		modes: {personal: 'otp', household: 'otp', business: 'instant'},
	},
	// Placeholder: generic manual steps until the HDBank flow is confirmed.
	{
		slug: 'hdbank',
		code: 'HDB',
		bin: '970437',
		name: 'HDBank',
		fullName: 'Ngân hàng TMCP Phát triển TP. Hồ Chí Minh',
		searchNames: ['hdbank', 'phát triển tp hồ chí minh', 'hd bank'],
		accountTypes: ['business'],
		modes: {business: 'manual'},
	},
];

export const BANK_ATTACHMENTS: Partial<Record<string, AttachmentInfo[]>> = {
	acb: [
		{
			title: {
				vi: 'QF-36 – Phiếu đăng ký dịch vụ thu hộ qua Tài khoản định danh',
				en: 'QF-36 – Collection via identifier account, registration form',
			},
			kind: 'docx',
			href: '/docs/acb/qf-36-phieu-dang-ky-thu-ho-tk-dinh-danh.docx',
		},
		{
			title: {
				vi: 'QF-37 – Điều kiện điều khoản dịch vụ thu hộ qua Tài khoản định danh',
				en: 'QF-37 – Collection via identifier account, terms and conditions',
			},
			kind: 'docx',
			href: '/docs/acb/qf-37-dieu-kien-dieu-khoan-thu-ho-tk-dinh-danh.docx',
		},
	],
	agribank: [
		{
			title: {
				vi: 'Mẫu 01 – Giấy đăng ký dịch vụ Loa báo có',
				en: 'Form 01 – Loa báo có (payment speaker) service registration',
			},
			kind: 'docx',
			href: '/docs/agribank/mau-01-dang-ky-dich-vu-loa-bao-co.docx',
		},
	],
	vpbank: [
		{
			title: {
				vi: 'Hướng dẫn đăng ký kết nối đối tác trên VPBank NeoBiz',
				en: 'Partner connection guide for VPBank NeoBiz',
			},
			kind: 'pdf',
			href: '/docs/vpbank/huong-dan-dang-ky-ket-noi-doi-tac-neobiz.pdf',
		},
		{
			title: {
				vi: 'Giấy đề nghị sử dụng dịch vụ MerchantQR',
				en: 'MerchantQR service request form',
			},
			kind: 'docx',
			href: '/docs/vpbank/giay-de-nghi-su-dung-merchantqr.docx',
		},
		{
			title: {
				vi: 'Văn bản thỏa thuận bảo vệ và xử lý dữ liệu cá nhân',
				en: 'Personal data protection and processing agreement',
			},
			kind: 'docx',
			href: '/docs/vpbank/thoa-thuan-bao-ve-du-lieu-ca-nhan.docx',
		},
		{
			title: {
				vi: 'Hợp đồng cung ứng dịch vụ MerchantQR',
				en: 'MerchantQR service contract',
			},
			kind: 'doc',
			href: '/docs/vpbank/hop-dong-cung-ung-dich-vu-merchantqr.doc',
		},
	],
};

export const BANK_SQUARE_LOGOS: Record<string, string> = {
	ACB: '/banks-square/acb-icon.webp',
	BIDV: '/banks-square/bidv-icon.webp',
	MB: '/banks-square/mbbank-icon.webp',
	MBB: '/banks-square/mbbank-icon.webp',
	OCB: '/banks-square/ocb-icon.webp',
	CTG: '/banks-square/vietinbank-icon.webp',
	ICB: '/banks-square/vietinbank-icon.webp',
	VIB: '/banks-square/vib-icon.png',
	VPB: '/banks-square/vpbank-icon.webp',
	STB: '/banks-square/sacombank-icon.webp',
	PGB: '/banks-square/pgbank-icon.png',
	SHBVN: '/banks-square/shinhanbank-icon.png',
	COOPBANK: '/banks-square/Co-opbank-icon.png',
	VCB: '/banks-square/vietcombank-icon.png',
	MSB: '/banks-square/msb-icon.png',
	TPB: '/banks-square/tpbank-icon.webp',
	VBA: '/banks-square/agribank-icon.png',
	HDB: '/banks-square/hdbank-icon.png',
};

export function getLogoUrl(bank: Bank): string {
	return BANK_SQUARE_LOGOS[bank.code];
}

export function findBankBySlug(slug: string | undefined): Bank | undefined {
	if (!slug) return undefined;
	return BANKS.find(b => b.slug === slug);
}

function removeVietnameseTones(str: string): string {
	return str
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[đĐ]/g, d => (d === 'đ' ? 'd' : 'D'));
}

export function findBankBySearchTerm(term: string | undefined): Bank | undefined {
	if (!term) return undefined;
	const compact = removeVietnameseTones(term).toLowerCase();
	return BANKS.find(b => b.slug === compact || b.code.toLowerCase() === compact || b.bin === term);
}
