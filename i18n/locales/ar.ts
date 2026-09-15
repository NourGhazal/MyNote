import type { LocaleMessageShape } from '../../app/i18n/types'
import type { en } from './en'

export const ar = {
  meta: {
    title: 'مرسال الحبايب'
  },
  brand: {
    name: 'مرسال الحبايب',
    tagline: 'رسائل صغيرة، تبقى قريبة من القلب'
  },
  language: {
    label: 'اللغة',
    ar: 'العربية',
    en: 'English'
  },
  common: {
    loading: 'جارٍ التحميل…',
    retry: 'حاول مرة أخرى',
    cancel: 'إلغاء',
    save: 'حفظ',
    edit: 'تعديل',
    delete: 'حذف',
    close: 'إغلاق',
    logout: 'تسجيل الخروج'
  },
  a11y: {
    skipToContent: 'انتقل إلى المحتوى الرئيسي',
    mainNavigation: 'التنقل الرئيسي',
    openUserMenu: 'افتح قائمة المستخدم',
    messageActions: 'إجراءات هذه الرسالة',
    profilePhoto: 'صورة {name} الشخصية',
    openProfilePhoto: 'افتح صورة {name} الشخصية',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور'
  },
  login: {
    eyebrow: 'مساحة خاصة لاثنين',
    title: 'مرحبًا بعودتك',
    intro: 'سجّل الدخول واترك كلمة جميلة لمن تحب.',
    email: 'البريد الإلكتروني',
    emailPlaceholder: "you{'@'}example.com",
    password: 'كلمة المرور',
    passwordPlaceholder: 'أدخل كلمة المرور',
    submit: 'افتح رسائلنا',
    submitting: 'جارٍ الفتح…',
    validationEmail: 'أدخل بريدًا إلكترونيًا صحيحًا.',
    validationPassword: 'أدخل كلمة المرور.',
    invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    tooManyRequests: 'محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا.',
    genericError: 'تعذّر تسجيل دخولك. حاول مرة أخرى.'
  },
  auth: {
    checking: 'نحضر مساحتك الخاصة...',
    missingProfileTitle: 'ملفك الشخصي غير جاهز بعد',
    missingProfileBody: 'يجب أن ينشئ المسؤول ملفك المطابق قبل أن تتمكن من فتح الرسائل.',
    profileErrorTitle: 'تعذّر تحميل ملفك الشخصي',
    profileErrorBody: 'تحقق من اتصالك ثم حاول تحميل ملفك مرة أخرى.',
    retryProfile: 'حاول مرة أخرى',
    configurationTitle: 'إعدادات Firebase غير مكتملة',
    configurationBody: 'استبدل قيم Firebase التجريبية في ملف .env ثم أعد تشغيل خادم التطوير.'
  },
  header: {
    greeting: 'أهلًا، {name}',
    feed: 'رسائلنا'
  },
  avatar: {
    open: 'تغيير الصورة الشخصية',
    choose: 'اختر صورة شخصية',
    success: 'تم تحديث صورتك الشخصية.',
    typeError: 'اختر ملف صورة مثل JPEG أو PNG أو GIF أو WebP أو AVIF أو HEIC.',
    sizeError: 'اختر صورة أصغر من 25 ميجابايت.',
    uploadError: 'تعذّر تحديث صورتك الشخصية.',
    readError: 'تعذّرت قراءة الصورة من جهازك. نزّل نسخة أو احفظها على جهازك، ثم اخترها مجددًا.',
    emptyError: 'الملف المحدّد لا يحتوي على بيانات صورة.',
    editorTitle: 'تعديل الصورة الشخصية',
    editorBody: 'اسحب الصورة لتحديد الجزء المربّع، ثم دوّرها أو كبّرها عند الحاجة.',
    preview: 'معاينة قص الصورة الشخصية',
    dragHint: 'اسحب لتغيير الموضع. استخدم أسهم لوحة المفاتيح عند تحديد المعاينة.',
    rotateLeft: 'دوّر لليسار',
    rotateRight: 'دوّر لليمين',
    zoom: 'تكبير',
    upload: 'استخدم هذه الصورة',
    chooseAnother: 'حمّل صورة أخرى',
    processingError: 'تعذّرت معالجة هذه الصورة. اختر صورة أخرى.'
  },
  nickname: {
    editAction: 'تغيير الاسم المستعار لـ {name}',
    input: 'الاسم المستعار',
    invalid: 'استخدم اسمًا مستعارًا من 1 إلى 50 حرفًا.',
    success: 'تم تحديث الاسم المستعار.',
    error: 'تعذّر تحديث الاسم المستعار.'
  },
  password: {
    open: 'تغيير كلمة المرور',
    title: 'تغيير كلمة المرور',
    intro: 'أدخل كلمة مرورك الحالية، ثم اختر كلمة مرور جديدة.',
    current: 'كلمة المرور الحالية',
    new: 'كلمة المرور الجديدة',
    confirm: 'تأكيد كلمة المرور الجديدة',
    submit: 'تحديث كلمة المرور',
    changing: 'جارٍ التحديث…',
    currentRequired: 'أدخل كلمة مرورك الحالية.',
    newTooShort: 'استخدم 6 أحرف على الأقل لكلمة المرور الجديدة.',
    newUnchanged: 'اختر كلمة مرور مختلفة عن الحالية.',
    confirmationMismatch: 'كلمتا المرور الجديدتان غير متطابقتين.',
    currentIncorrect: 'كلمة المرور الحالية غير صحيحة.',
    newTooWeak: 'اختر كلمة مرور أقوى.',
    success: 'تم تحديث كلمة المرور.',
    error: 'تعذّر تحديث كلمة المرور. حاول مرة أخرى.'
  },
  composer: {
    title: 'عبر عن روحك لروحك',
    hint: 'هنا مساحتك',
    label: 'رسالتك',
    placeholder: 'خاطرة، ذكرى، أو كلمة من القلب…',
    characterCount: '{count} من {max} حرف',
    submit: 'أرسل الرسالة',
    submitting: 'جارٍ الإرسال…',
    required: 'اكتب شيئًا قبل الإرسال.',
    tooLong: 'اجعل رسالتك في حدود {max} حرف.',
    success: 'وصلت رسالتك.',
    error: 'تعذّر إرسال رسالتك. حاول مرة أخرى.'
  },
  feed: {
    eyebrow: 'من القلب',
    title: 'ارشيف الحبايب',
    subtitle: 'كلمات تستحق أن نعود إليها، الأحدث أولًا.',
    loading: 'نجمع رسائلكما…',
    emptyTitle: 'الصفحة الأولى بانتظاركما',
    emptyBody: 'اترك أول رسالة في الأعلى وابدأ أرشيفكما الصغير.',
    loadMore: 'حمّل رسائل أقدم',
    loadingMore: 'جارٍ تحميل رسائل أقدم…',
    end: 'وصلت إلى بداية الحكاية.',
    error: 'تعذّر تحميل الرسائل.',
    retry: 'حاول التحميل مرة أخرى'
  },
  message: {
    edited: 'معدّلة',
    editAction: 'تعديل هذه الرسالة',
    deleteAction: 'حذف هذه الرسالة',
    profilePhotoTitle: 'صورة {name} الشخصية',
    unknownDate: 'التاريخ غير متاح'
  },
  edit: {
    title: 'عدّل رسالتك',
    label: 'نص الرسالة',
    save: 'حفظ التغييرات',
    saving: 'جارٍ الحفظ…',
    success: 'تم تحديث رسالتك.',
    error: 'تعذّر حفظ تعديلاتك.'
  },
  deletion: {
    title: 'هل تريد حذف هذه الرسالة؟',
    body: 'لا يمكن التراجع عن هذا الإجراء.',
    confirm: 'حذف الرسالة',
    deleting: 'جارٍ الحذف…',
    success: 'تم حذف الرسالة.',
    error: 'تعذّر حذف الرسالة.'
  },
  errors: {
    permission: 'ليست لديك صلاحية تنفيذ هذا الإجراء.',
    network: 'تحقق من اتصالك ثم حاول مرة أخرى.',
    generic: 'حدث خطأ ما. حاول مرة أخرى.'
  }
} as const satisfies LocaleMessageShape<typeof en>

export default defineI18nLocale(() => ar)
