export const locales = ['vi', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'vi';

export const localeLabels: Record<Locale, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
};

export function isLocale(value: string | null | undefined): value is Locale {
  return value === 'vi' || value === 'en';
}

export type Messages = {
  languageLabel: string;
  getStarted: string;
  editInstructions: string;
  count: (count: number) => string;
  documentation: string;
  documentationSubtitle: string;
  exploreVite: string;
  learnMore: string;
  connectWithUs: string;
  connectSubtitle: string;
  welcome: string;
  tryEditing: string;
  devTools: string;
  freshStart: string;
  devtoolsHintWeb: string;
  devtoolsHintDeviceStart: string;
  devtoolsHintDeviceEnd: string;
  devtoolsHintShortcut: string;
  explore: string;
  exploreSubtitle: string;
  expoDocumentation: string;
  fileBasedRouting: string;
  fileBasedRoutingBodyStart: string;
  fileBasedRoutingBodyMiddle: string;
  fileBasedRoutingBodyEnd: string;
  crossPlatform: string;
  crossPlatformBodyStart: string;
  crossPlatformBodyEnd: string;
  images: string;
  imagesBody: string;
  darkMode: string;
  darkModeBodyStart: string;
  darkModeBodyEnd: string;
  animations: string;
  animationsBodyStart: string;
  animationsBodyEnd: string;
  homeTab: string;
  exploreTab: string;
  brandName: string;
  docsLink: string;
};

export const messages: Record<Locale, Messages> = {
  vi: {
    languageLabel: 'Ngôn ngữ',
    getStarted: 'Bắt đầu',
    editInstructions: 'Chỉnh sửa {file} và lưu để kiểm tra {feature}',
    count: (count) => `Số lượt bấm: ${count}`,
    documentation: 'Tài liệu',
    documentationSubtitle: 'Mọi câu hỏi đều có lời giải',
    exploreVite: 'Khám phá Vite',
    learnMore: 'Tìm hiểu thêm',
    connectWithUs: 'Kết nối với chúng tôi',
    connectSubtitle: 'Tham gia cộng đồng Vite',
    welcome: 'Chào mừng đến với aivo',
    tryEditing: 'Thử chỉnh sửa',
    devTools: 'Công cụ phát triển',
    freshStart: 'Bắt đầu mới',
    devtoolsHintWeb: 'dùng công cụ phát triển của trình duyệt',
    devtoolsHintDeviceStart: 'lắc thiết bị hoặc nhấn ',
    devtoolsHintDeviceEnd: ' trong terminal',
    devtoolsHintShortcut: 'nhấn ',
    explore: 'Khám phá',
    exploreSubtitle: 'Ứng dụng mẫu này chứa mã ví dụ\nđể bạn bắt đầu.',
    expoDocumentation: 'Tài liệu Expo',
    fileBasedRouting: 'Định tuyến theo tệp',
    fileBasedRoutingBodyStart: 'Ứng dụng có hai màn hình: ',
    fileBasedRoutingBodyMiddle: ' và ',
    fileBasedRoutingBodyEnd: '.',
    crossPlatform: 'Hỗ trợ Android, iOS và web',
    crossPlatformBodyStart:
      'Bạn có thể mở dự án này trên Android, iOS và web. Để mở phiên bản web, nhấn ',
    crossPlatformBodyEnd: ' trong terminal đang chạy dự án.',
    images: 'Hình ảnh',
    imagesBody:
      'Với ảnh tĩnh, bạn có thể dùng hậu tố @2x và @3x để cung cấp ảnh cho các mật độ màn hình khác nhau.',
    darkMode: 'Thành phần sáng/tối',
    darkModeBodyStart:
      'Mẫu này hỗ trợ chế độ sáng và tối. Hàm useColorScheme() giúp bạn kiểm tra chế độ hiện tại để điều chỉnh màu sắc phù hợp.',
    darkModeBodyEnd: '',
    animations: 'Hoạt ảnh',
    animationsBodyStart:
      'Mẫu này chứa một thành phần hoạt ảnh ví dụ. Tệp ',
    animationsBodyEnd:
      ' dùng thư viện react-native-reanimated để tạo hiệu ứng mở rộng gợi ý.',
    homeTab: 'Trang chủ',
    exploreTab: 'Khám phá',
    brandName: 'aivo',
    docsLink: 'Tài liệu',
  },
  en: {
    languageLabel: 'Language',
    getStarted: 'Get started',
    editInstructions: 'Edit {file} and save to test {feature}',
    count: (count) => `Count is ${count}`,
    documentation: 'Documentation',
    documentationSubtitle: 'Your questions, answered',
    exploreVite: 'Explore Vite',
    learnMore: 'Learn more',
    connectWithUs: 'Connect with us',
    connectSubtitle: 'Join the Vite community',
    welcome: 'Welcome to aivo',
    tryEditing: 'Try editing',
    devTools: 'Dev tools',
    freshStart: 'Fresh start',
    devtoolsHintWeb: 'use browser devtools',
    devtoolsHintDeviceStart: 'shake device or press ',
    devtoolsHintDeviceEnd: ' in terminal',
    devtoolsHintShortcut: 'press ',
    explore: 'Explore',
    exploreSubtitle: 'This starter app includes example\ncode to help you get started.',
    expoDocumentation: 'Expo documentation',
    fileBasedRouting: 'File-based routing',
    fileBasedRoutingBodyStart: 'This app has two screens: ',
    fileBasedRoutingBodyMiddle: ' and ',
    fileBasedRoutingBodyEnd: '.',
    crossPlatform: 'Android, iOS, and web support',
    crossPlatformBodyStart:
      'You can open this project on Android, iOS, and the web. To open the web version, press ',
    crossPlatformBodyEnd: ' in the terminal running this project.',
    images: 'Images',
    imagesBody:
      'For static images, you can use the @2x and @3x suffixes to provide files for different screen densities.',
    darkMode: 'Light and dark mode components',
    darkModeBodyStart:
      'This template has light and dark mode support. The useColorScheme() hook lets you inspect what the user\'s current color scheme is, and so you can adjust UI colors accordingly.',
    darkModeBodyEnd: '',
    animations: 'Animations',
    animationsBodyStart:
      'This template includes an example of an animated component. The file ',
    animationsBodyEnd:
      ' uses the powerful react-native-reanimated library to animate opening this hint.',
    homeTab: 'Home',
    exploreTab: 'Explore',
    brandName: 'aivo',
    docsLink: 'Docs',
  },
};

export function formatMessage(
  template: string,
  values: Record<string, string>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`);
}
