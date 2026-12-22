import type {AccountFlow, AccountType, Bank, FlowStep, LinkMode} from '../../data/banks';

export const banks = {
  title: 'Liên kết ngân hàng',
  subtitle: 'Chọn ngân hàng để xem quy trình liên kết theo từng loại tài khoản.',
  search: {
    placeholder: 'Tìm ngân hàng, mã BIN hoặc từ khoá...',
    empty: 'Không tìm thấy ngân hàng phù hợp.',
  },
  glossary: {
    title: 'Thuật ngữ',
    subtitle: 'Các từ viết tắt dùng xuyên suốt hướng dẫn.',
  },
  list: {
    title: 'Danh sách ngân hàng',
    searchPlaceholder: 'Tìm nhanh ngân hàng...',
    switchLabel: 'Chọn ngân hàng khác',
  },
  card: {
    cta: 'Xem hướng dẫn',
  },
  detail: {
    back: 'Tất cả ngân hàng',
    bin: 'Mã BIN',
    filter: 'Loại tài khoản',
    settlementTitle: 'Phương thức nhận tiền',
    settlementSubtitle:
      'ApiPay cấp tài khoản ảo (VA) cho một số ngân hàng; các ngân hàng còn lại nhận tiền qua số tài khoản gốc.',
    settlementMethod: 'Nhận tiền qua',
    settlementVa: 'Tài khoản ảo (VA)',
    settlementOrigin: 'Tài khoản gốc',
    flowsTitle: 'Quy trình liên kết',
    flowsSubtitle: 'Các bước ở mức tổng quan. Thao tác thực tế thực hiện trên dashboard ApiPay.',
    notesTitle: 'Lưu ý',
    attachmentsTitle: 'Tài liệu đính kèm',
    attachmentsSubtitle: 'Biểu mẫu và hướng dẫn của ngân hàng.',
    attachmentsDownload: 'Tải xuống',
    notSupported: 'Không hỗ trợ loại tài khoản này',
    linkCta: 'Thêm ngân hàng',
    linkHint: 'Mở my.apipay.vn → Ngân hàng → Thêm ngân hàng',
  },
};

const DASHBOARD_STEP: FlowStep = {
  title: 'Mở Dashboard ApiPay',
  body: 'Đăng nhập my.apipay.vn, vào mục Ngân hàng → Thêm ngân hàng.',
};

const OTP_STEPS: FlowStep[] = [
  DASHBOARD_STEP,
  {
    title: 'Chọn ngân hàng và loại tài khoản',
    body: 'Chọn ngân hàng, sau đó chọn loại tài khoản bạn muốn liên kết (CN / HKD / DN).',
  },
  {
    title: 'Nhập thông tin tài khoản',
    body: 'Điền số tài khoản (STK) và các thông tin liên quan theo hướng dẫn trên màn hình. Bạn cũng có thể thêm tên gợi nhớ (tùy chọn) để dễ nhận biết tài khoản sau này.',
  },
  {
    title: 'Xác nhận OTP',
    body: 'Nhập mã OTP do ngân hàng gửi đến thiết bị của bạn để xác nhận liên kết.',
  },
  {
    title: 'Hoàn tất',
    body: 'Tài khoản chuyển sang trạng thái Active và sẵn sàng nhận tiền.',
  },
];

const MANUAL_STEPS: FlowStep[] = [
  DASHBOARD_STEP,
  {
    title: 'Chọn ngân hàng và loại tài khoản',
    body: 'Chọn ngân hàng và loại tài khoản bạn muốn liên kết.',
  },
  {
    title: 'Gửi yêu cầu kích hoạt',
    body: 'Dashboard hiển thị trạng thái “Yêu cầu kích hoạt”. ApiPay tiếp nhận và xử lý yêu cầu.',
  },
  {
    title: 'ApiPay kích hoạt',
    body: 'ApiPay hoàn tất kích hoạt sau khi nhận yêu cầu. Tạo ticket hỗ trợ hoặc liên hệ support@apipay.vn nếu còn chờ lâu.',
  },
  {
    title: 'Hoàn tất',
    body: 'Tài khoản chuyển sang trạng thái Active và sẵn sàng nhận tiền.',
  },
];

const APP_STEPS: FlowStep[] = [
  DASHBOARD_STEP,
  {
    title: 'Chọn ngân hàng và loại tài khoản',
    body: 'Chọn ngân hàng và loại tài khoản bạn muốn liên kết.',
  },
  {
    title: 'Nhập thông tin tài khoản',
    body: 'Điền số tài khoản (STK) và các thông tin liên quan theo hướng dẫn trên màn hình.',
  },
  {
    title: 'Duyệt trên app ngân hàng',
    body: 'Dashboard hiển thị liên kết hoặc mã QR. Mở app ngân hàng và xác nhận yêu cầu liên kết.',
  },
  {
    title: 'Hoàn tất',
    body: 'Dashboard tự cập nhật khi ngân hàng xác nhận. Tài khoản chuyển sang trạng thái Active và sẵn sàng nhận tiền.',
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

const TPBANK_VA_NOTE = 'Khách chuyển khoản thẳng vào số tài khoản gốc, không tạo tài khoản ảo (VA).';
const TPBANK_REMOVE_NOTE = 'Tài khoản TPBank đã kích hoạt không tự xoá được; hãy tắt ngân hàng hoặc liên hệ hỗ trợ.';

const AGRIBANK_ECOMMERCE_NOTE =
  'Tài khoản cần đăng ký dịch vụ thương mại điện tử. Tài khoản đã xác minh tại quầy có thể đăng ký online, tài khoản mở online cần ra quầy đăng ký.';

const COMING_SOON_NOTE = 'Hướng dẫn chi tiết đang được cập nhật. Liên hệ support@apipay.vn để được hỗ trợ liên kết.';

const ACB_VA_NOTE =
  'Chỉ cần nộp QF-36 và QF-37 cho ACB khi muốn nhận tiền qua Tài khoản định danh (VA). Liên kết tài khoản gốc không cần biểu mẫu.';
const MB_VOLUME_NOTE =
  'Tài khoản có nhiều giao dịch mỗi ngày nên dùng tài khoản chuyên thu (mở mới hoặc chuyển đổi tại MB) để không bị sót giao dịch.';
const MSB_REFERRAL_NOTE =
  'Không chỉnh sửa mã giới thiệu khi liên kết.';
const MSB_ONCE_NOTE =
  'Mỗi tài khoản chỉ liên kết một lần. Đã huỷ liên kết hoặc đã liên kết ở nơi khác thì không liên kết lại được.';
const OCB_CONTRACT_NOTES = [
  'Doanh nghiệp và hộ kinh doanh ký hợp đồng 2 bên với OCB trước khi ApiPay kích hoạt.',
  'Thời gian xử lý thường 2–3 ngày.',
];
const PENDING_NOTE =
  'Sau khi gửi yêu cầu, dashboard có thể hiển thị trạng thái chờ kích hoạt trong lúc ApiPay xử lý.';
const VIB_SPEAKER_NOTE =
  'Cần đăng ký nhận loa trên VIB Business trước khi liên kết, nếu không VIB sẽ từ chối tạo VA.';
const VIETINBANK_CONTENT_NOTE =
  'Giao dịch vào tài khoản VietinBank không kèm nội dung chuyển khoản, nên không đối soát được theo nội dung.';
const VIETCOMBANK_APP_NOTES = [
  'Quét mã QR hoặc bấm “Mở Vietcombank” trên dashboard, sau đó duyệt yêu cầu trong app Vietcombank.',
  'Sau khi duyệt, ApiPay cấp số tài khoản ảo (VA) cho tài khoản này.',
];
const VIETCOMBANK_CONTRACT_NOTES = [
  'Chuẩn bị: tên đơn vị, số tài khoản gốc tại Vietcombank, mã số thuế, địa chỉ, người đại diện và số điện thoại người đại diện.',
  'Vietcombank ký hợp đồng dịch vụ VCB OneQR với bạn, sau đó ApiPay kích hoạt.',
  'Thời gian xử lý thường 5–6 ngày.',
];
const VPBANK_VA_NOTES = [
  'Liên kết VA: nộp cho VPBank CCCD và VNeID mức 2 của người đại diện, giấy đăng ký kinh doanh, điều lệ công ty, 05 ảnh chụp văn phòng để được cấp mã MCC.',
  'Khi có mã MCC, nộp thêm 3 biểu mẫu MerchantQR ở mục Tài liệu đính kèm. VPBank cấp Merchant ID (MID) và Terminal ID (TID), bạn gửi 2 mã này tới support@apipay.vn.',
  'Thời gian xử lý VA thường 5–7 ngày.',
];

export const BANK_NOTES: Record<string, Partial<Record<AccountType, string[]>>> = {
  acb: {household: [ACB_VA_NOTE], business: [ACB_VA_NOTE]},
  agribank: {
    personal: [AGRIBANK_ECOMMERCE_NOTE],
    household: [AGRIBANK_ECOMMERCE_NOTE],
    business: [
      AGRIBANK_ECOMMERCE_NOTE,
      'Doanh nghiệp nộp Mẫu 01 (tải ở mục Tài liệu đính kèm) tại chi nhánh Agribank trước khi liên kết, và báo cán bộ ngân hàng là dùng loa của Công ty cổ phần Công nghệ HENO, đơn vị vận hành Tingee. Đã nộp trước đó thì không cần ra quầy.',
      'Tài khoản được liên kết ngay, không cần OTP. ApiPay cấp số tài khoản ảo (VA) sau khi liên kết.',
    ],
  },
  bidv: {
    business: [
      'Liên hệ cán bộ BIDV phụ trách để điền mẫu đăng ký thu hộ qua Tài khoản định danh theo Công văn 23553 ngày 26/06/2026.',
      'Thời gian xử lý thường 3–5 ngày.',
    ],
  },
  hdbank: {business: [COMING_SOON_NOTE]},
  mb: {household: [MB_VOLUME_NOTE], business: [MB_VOLUME_NOTE]},
  msb: {
    personal: [MSB_REFERRAL_NOTE, MSB_ONCE_NOTE],
    household: [MSB_REFERRAL_NOTE, MSB_ONCE_NOTE],
    business: [
      'Doanh nghiệp cần đăng ký dịch vụ MSB Merchant tại quầy MSB, qua đối tác liên kết Tingee (CTCP Công nghệ HENO). MSB xử lý trong 1–3 ngày làm việc.',
      MSB_REFERRAL_NOTE,
      MSB_ONCE_NOTE,
      PENDING_NOTE,
    ],
  },
  ocb: {household: OCB_CONTRACT_NOTES, business: OCB_CONTRACT_NOTES},
  sacombank: {
    household: ['Liên kết HKD dùng chung luồng tự thao tác với tài khoản cá nhân.'],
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
      'Doanh nghiệp liên hệ support@apipay.vn để được cấu hình trước khi liên kết.',
      VIB_SPEAKER_NOTE,
    ],
  },
  vietcombank: {
    personal: VIETCOMBANK_APP_NOTES,
    household: [
      'Đồng bộ tài khoản hộ kinh doanh với ứng dụng VCB Digibank trước khi liên kết.',
      ...VIETCOMBANK_APP_NOTES,
    ],
    business: VIETCOMBANK_CONTRACT_NOTES,
  },
  vietinbank: {
    personal: [VIETINBANK_CONTENT_NOTE],
    household: [VIETINBANK_CONTENT_NOTE],
    business: [
      VIETINBANK_CONTENT_NOTE,
      'Liên hệ cán bộ VietinBank phụ trách để ký hợp đồng và lấy bộ biểu mẫu BM01a, BM01b, BM01 + BM02.',
      'Thời gian xử lý thường 3–5 ngày.',
    ],
  },
  vpbank: {
    business: [
      'Liên kết tài khoản gốc: chỉ áp dụng cho VPBank NeoBiz. NeoBiz Plus không liên kết được.',
      'Cần USB Token chữ ký số đã đăng ký với VPBank NeoBiz và cắm trong suốt quá trình duyệt.',
      'Tài khoản NeoBiz đăng ký trước tháng 7/2025 cần đăng ký thêm xác thực chữ ký số theo biểu mẫu MB05 và MB31.',
      ...VPBANK_VA_NOTES,
    ],
  },
};

export function getNotes(bank: Bank, accountType: AccountType): string[] {
  return BANK_NOTES[bank.slug]?.[accountType] ?? [];
}
