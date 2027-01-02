export const locales = ["vi", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "vi";

export const localeLabels: Record<Locale, string> = {
  vi: "Tiếng Việt",
  en: "English",
};

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "vi" || value === "en";
}

export type FaqItem = {
  question: string;
  answer: string;
};

export type Messages = {
  languageLabel: string;
  auth: {
    subtitle: string;
    welcomeBack: string;
    welcomeMobile: string;
    signInSubtitle: string;
    mobileSubtitle: string;
    continueWithGoogle: string;
    continueWithFacebook: string;
    or: string;
    emailAddress: string;
    emailPlaceholder: string;
    sendOtp: string;
    resendOtp: string;
    enterOtp: string;
    otpSent: string;
    verifyCode: string;
    verifying: string;
    sending: string;
    changeEmail: string;
    invalidEmail: string;
    invalidOtp: string;
    legal: string;
    terms: string;
    privacy: string;
    support: string;
    signedInAs: string;
    signOut: string;
    checkingSession: string;
    sessionExpired: string;
    providerUnavailable: string;
    rateLimited: string;
    networkUnavailable: string;
    emailDeliveryFailed: string;
    retry: string;
    policyDraft: string;
    policyConsentTitle: string;
    policyConsentBody: string;
    policyConsentTerms: string;
    policyConsentPrivacy: string;
    policyConsentAgree: string;
    policyConsentDecline: string;
    policyNotice: string;
  };
  nav: {
    dashboard: string;
    fitness: string;
    wellness: string;
    goals: string;
    reports: string;
    settings: string;
    home: string;
    dailyPlan: string;
    mealPlan: string;
    notifications: string;
    dateRange: string;
    features: string;
    howItWorks: string;
    aiCoach: string;
    nutrition: string;
    faq: string;
    signIn: string;
    getStarted: string;
    menu: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    getStarted: string;
    exploreFeatures: string;
    dashboard: string;
    dailyActivity: string;
    active: string;
    goal: string;
    onTrack: string;
    aiCoach: string;
    live: string;
    squat: string;
    keepBackNeutral: string;
    aiNutrition: string;
    estCalories: string;
    mealScan: string;
  };
  features: {
    title: string;
    subtitle: string;
    cards: {
      plans: {
        title: string;
        description: string;
        mon: string;
        done: string;
        wed: string;
        today: string;
      };
      coach: { title: string; description: string; repCounter: string };
      nutrition: { title: string; description: string; mealScan: string };
      progress: { title: string; description: string };
    };
  };
  howItWorks: {
    title: string;
    steps: { title: string; description: string }[];
  };
  coach: {
    title: string;
    subtitle: string;
    exercise: string;
    reps: string;
    formHint: string;
    bullets: { title: string; description: string }[];
    privacyNote: string;
  };
  nutrition: {
    title: string;
    subtitle: string;
    bullets: string[];
    flowLabel: string;
    flow: string[];
    aiAnalysis: string;
    mealName: string;
    estimateNote: string;
    kcal: string;
    protein: string;
    carbs: string;
    fat: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    overview: string;
    trends: string;
    weight: string;
    muscle: string;
    bodyFat: string;
    high: string;
    mid: string;
    low: string;
    week1: string;
    week2: string;
    week3: string;
    week4: string;
    fitnessGoal: string;
    workoutsCompleted: string;
    dailyActivity: string;
    stepsToday: string;
    nutrition: string;
    kcalLogged: string;
  };
  planner: {
    title: string;
    subtitle: string;
    items: { time: string; name: string; status: string; action: string }[];
  };
  privacy: {
    title: string;
    subtitle: string;
    cards: { title: string; description: string }[];
  };
  pricing: {
    badge: string;
    title: string;
    subtitle: string;
    perMonth: string;
    perYear: string;
    plans: {
      name: string;
      tag: string;
      description: string;
      features: string[];
      cta: string;
    }[];
  };
  cta: {
    title: string;
    subtitle: string;
    primary: string;
    secondary: string;
  };
  faq: {
    title: string;
    items: FaqItem[];
  };
  footer: {
    tagline: string;
    product: string;
    resources: string;
    legal: string;
    support: string;
    privacyPolicy: string;
    terms: string;
    copyright: string;
  };
  // Legacy starter keys retained for Mobile compatibility.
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

const legacyVi = {
  languageLabel: "Ngôn ngữ",
  getStarted: "Bắt đầu",
  editInstructions: "Chỉnh sửa {file} và lưu để kiểm tra {feature}",
  count: (count: number) => `Số lượt bấm: ${count}`,
  documentation: "Tài liệu",
  documentationSubtitle: "Mọi câu hỏi đều có lời giải",
  exploreVite: "Khám phá Vite",
  learnMore: "Tìm hiểu thêm",
  connectWithUs: "Kết nối với chúng tôi",
  connectSubtitle: "Tham gia cộng đồng Vite",
  welcome: "Chào mừng đến với aivo",
  tryEditing: "Thử chỉnh sửa",
  devTools: "Công cụ phát triển",
  freshStart: "Bắt đầu mới",
  devtoolsHintWeb: "dùng công cụ phát triển của trình duyệt",
  devtoolsHintDeviceStart: "lắc thiết bị hoặc nhấn ",
  devtoolsHintDeviceEnd: " trong terminal",
  devtoolsHintShortcut: "nhấn ",
  explore: "Khám phá",
  exploreSubtitle: "Ứng dụng mẫu này chứa mã ví dụ\nđể bạn bắt đầu.",
  expoDocumentation: "Tài liệu Expo",
  fileBasedRouting: "Định tuyến theo tệp",
  fileBasedRoutingBodyStart: "Ứng dụng có hai màn hình: ",
  fileBasedRoutingBodyMiddle: " và ",
  fileBasedRoutingBodyEnd: ".",
  crossPlatform: "Hỗ trợ Android, iOS và web",
  crossPlatformBodyStart:
    "Bạn có thể mở dự án này trên Android, iOS và web. Để mở phiên bản web, nhấn ",
  crossPlatformBodyEnd: " trong terminal đang chạy dự án.",
  images: "Hình ảnh",
  imagesBody:
    "Với ảnh tĩnh, bạn có thể dùng hậu tố @2x và @3x để cung cấp ảnh cho các mật độ màn hình khác nhau.",
  darkMode: "Thành phần sáng/tối",
  darkModeBodyStart:
    "Mẫu này hỗ trợ chế độ sáng và tối. Hàm useColorScheme() giúp bạn kiểm tra chế độ hiện tại để điều chỉnh màu sắc phù hợp.",
  darkModeBodyEnd: "",
  animations: "Hoạt ảnh",
  animationsBodyStart: "Mẫu này chứa một thành phần hoạt ảnh ví dụ. Tệp ",
  animationsBodyEnd:
    " dùng thư viện react-native-reanimated để tạo hiệu ứng mở rộng gợi ý.",
  homeTab: "Trang chủ",
  exploreTab: "Khám phá",
  brandName: "aivo",
  docsLink: "Tài liệu",
};

const legacyEn = {
  languageLabel: "Language",
  getStarted: "Get started",
  editInstructions: "Edit {file} and save to test {feature}",
  count: (count: number) => `Count is ${count}`,
  documentation: "Documentation",
  documentationSubtitle: "Your questions, answered",
  exploreVite: "Explore Vite",
  learnMore: "Learn more",
  connectWithUs: "Connect with us",
  connectSubtitle: "Join the Vite community",
  welcome: "Welcome to aivo",
  tryEditing: "Try editing",
  devTools: "Dev tools",
  freshStart: "Fresh start",
  devtoolsHintWeb: "use browser devtools",
  devtoolsHintDeviceStart: "shake device or press ",
  devtoolsHintDeviceEnd: " in terminal",
  devtoolsHintShortcut: "press ",
  explore: "Explore",
  exploreSubtitle:
    "This starter app includes example\ncode to help you get started.",
  expoDocumentation: "Expo documentation",
  fileBasedRouting: "File-based routing",
  fileBasedRoutingBodyStart: "This app has two screens: ",
  fileBasedRoutingBodyMiddle: " and ",
  fileBasedRoutingBodyEnd: ".",
  crossPlatform: "Android, iOS, and web support",
  crossPlatformBodyStart:
    "You can open this project on Android, iOS, and the web. To open the web version, press ",
  crossPlatformBodyEnd: " in the terminal running this project.",
  images: "Images",
  imagesBody:
    "For static images, you can use the @2x and @3x suffixes to provide files for different screen densities.",
  darkMode: "Light and dark mode components",
  darkModeBodyStart:
    "This template has light and dark mode support. The useColorScheme() hook lets you inspect what the user's current color scheme is, and so you can adjust UI colors accordingly.",
  darkModeBodyEnd: "",
  animations: "Animations",
  animationsBodyStart:
    "This template includes an example of an animated component. The file ",
  animationsBodyEnd:
    " uses the powerful react-native-reanimated library to animate opening this hint.",
  homeTab: "Home",
  exploreTab: "Explore",
  brandName: "aivo",
  docsLink: "Docs",
};

export const messages: Record<Locale, Messages> = {
  vi: {
    ...legacyVi,
    auth: {
      subtitle: "Tổng quan sức khỏe của bạn",
      welcomeBack: "Chào mừng trở lại",
      welcomeMobile: "Chào mừng đến với AIVO",
      signInSubtitle:
        "Đăng nhập vào tài khoản AIVO Health Intelligence của bạn.",
      mobileSubtitle:
        "Fitness, dinh dưỡng và chăm sóc sức khỏe cá nhân hóa bằng AI.",
      continueWithGoogle: "Tiếp tục với Google",
      continueWithFacebook: "Tiếp tục với Facebook",
      or: "HOẶC",
      emailAddress: "Địa chỉ email",
      emailPlaceholder: "name@example.com",
      sendOtp: "Gửi mã OTP",
      resendOtp: "Gửi lại mã OTP",
      enterOtp: "Nhập mã 6 chữ số",
      otpSent: "Đã gửi mã một lần đến {email}. Kiểm tra hộp thư để tiếp tục.",
      verifyCode: "Xác nhận mã",
      verifying: "Đang xác nhận...",
      sending: "Đang gửi...",
      changeEmail: "Đổi email",
      invalidEmail: "Vui lòng nhập địa chỉ email hợp lệ.",
      invalidOtp: "Mã OTP không hợp lệ hoặc đã hết hạn.",
      legal:
        "Bằng việc tiếp tục, bạn đồng ý với {terms} và {privacy} của AIVO.",
      terms: "Điều khoản dịch vụ",
      privacy: "Chính sách quyền riêng tư",
      support: "Hỗ trợ",
      signedInAs: "Đăng nhập với {email}",
      signOut: "Đăng xuất",
      checkingSession: "Đang kiểm tra phiên đăng nhập...",
      sessionExpired: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
      providerUnavailable: "Phương thức đăng nhập này chưa khả dụng.",
      rateLimited: "Quá nhiều yêu cầu. Vui lòng thử lại sau.",
      networkUnavailable: "Không thể kết nối mạng. Vui lòng thử lại.",
      emailDeliveryFailed: "Không thể gửi mã OTP. Vui lòng thử lại sau.",
      retry: "Thử lại",
      policyDraft: "BẢN DỰ THẢO — CHƯA CÔNG BỐ",
      policyConsentTitle: "Điều khoản & Quyền riêng tư",
      policyConsentBody:
        "AIVO là công cụ hỗ trợ lối sống, không phải dịch vụ y tế; nội dung AI chỉ mang tính tham khảo. Vui lòng đọc và đồng ý Điều khoản dịch vụ cùng Chính sách quyền riêng tư để tiếp tục.",
      policyConsentTerms: "Điều khoản dịch vụ",
      policyConsentPrivacy: "Chính sách quyền riêng tư",
      policyConsentAgree: "Tôi đồng ý",
      policyConsentDecline: "Để sau",
      policyNotice:
        "Đây là tài liệu dự thảo nội bộ, chưa công bố chính thức và còn chứa thông tin cần điền trước khi phát hành.",
    },
    nav: {
      dashboard: "Bảng theo dõi",
      fitness: "Tập luyện",
      wellness: "Sức khỏe",
      goals: "Mục tiêu",
      reports: "Báo cáo",
      settings: "Cài đặt",
      home: "Trang chủ",
      dailyPlan: "Kế hoạch ngày",
      mealPlan: "Thực đơn",
      notifications: "Thông báo",
      dateRange: "Khoảng thời gian",
      features: "Tính năng",
      howItWorks: "Cách hoạt động",
      aiCoach: "AI Coach",
      nutrition: "Dinh dưỡng",
      faq: "FAQ",
      signIn: "Đăng nhập",
      getStarted: "Bắt đầu",
      menu: "Mở menu",
    },
    hero: {
      badge: "AI-Powered Fitness & Nutrition",
      title: "Huấn luyện viên AI cá nhân, được thiết kế riêng cho bạn.",
      subtitle:
        "Tập luyện thông minh hơn, ăn uống tốt hơn và hiểu rõ tiến trình của bạn cùng AI coach cá nhân hóa.",
      getStarted: "Bắt đầu",
      exploreFeatures: "Khám phá tính năng",
      dashboard: "Bảng theo dõi sức khỏe",
      dailyActivity: "Hoạt động hằng ngày",
      active: "Hoạt động",
      goal: "Mục tiêu",
      onTrack: "Đúng tiến độ",
      aiCoach: "AI Coach",
      live: "Trực tiếp",
      squat: "Squat",
      keepBackNeutral: "Giữ lưng thẳng",
      aiNutrition: "AI Dinh dưỡng",
      estCalories: "Ước tính Calo",
      mealScan: "Quét bữa ăn",
    },
    features: {
      title: "Mọi thứ bạn cần để đạt mục tiêu",
      subtitle:
        "Một người bạn đồng hành thông minh cho luyện tập, dinh dưỡng và tiến trình cá nhân.",
      cards: {
        plans: {
          title: "Kế hoạch tập luyện cá nhân hóa",
          description:
            "Lịch tập hằng tuần linh hoạt theo trình độ, thời gian rảnh và mục tiêu cá nhân của bạn.",
          mon: "T2 • Sức mạnh",
          done: "Xong",
          wed: "T4 • Vận động",
          today: "Hôm nay",
        },
        coach: {
          title: "AI Coach tập luyện thời gian thực",
          description:
            "Nhận diện tư thế qua camera, tự đếm số lần và hướng dẫn động tác trực tiếp.",
          repCounter: "Bộ đếm reps",
        },
        nutrition: {
          title: "Theo dõi dinh dưỡng thông minh",
          description:
            "Chụp ảnh bữa ăn để nhận ước tính calo và tỷ lệ dưỡng chất tức thì từ AI.",
          mealScan: "Quét bữa ăn",
        },
        progress: {
          title: "Hiểu rõ tiến trình của bạn",
          description:
            "Xem sự đều đặn, xu hướng cân nặng và hoạt động hằng ngày trong một bảng duy nhất.",
        },
      },
    },
    howItWorks: {
      title: "Hành trình fitness của bạn, thật đơn giản",
      steps: [
        {
          title: "Tạo hồ sơ",
          description:
            "Chia sẻ mục tiêu, trình độ và sở thích chỉ trong vài phút.",
        },
        {
          title: "Nhận kế hoạch AI",
          description:
            "Nhận lịch tập và thực đơn được cá nhân hóa theo ngày của bạn.",
        },
        {
          title: "Tập luyện & Ghi nhận",
          description:
            "Tập theo hướng dẫn có đếm reps và ghi bữa ăn bằng một bức ảnh.",
        },
        {
          title: "Xem lại & Cải thiện",
          description:
            "Theo dõi xu hướng để AIVO tinh chỉnh kế hoạch khi bạn tiến bộ.",
        },
      ],
    },
    coach: {
      title: "AI Coach ngay trong túi bạn.",
      subtitle:
        "Biến điện thoại thành trợ lý luyện tập thông minh với nhận diện chuyển động qua camera.",
      exercise: "Bài tập",
      reps: "Số reps",
      formHint: "Giữ lưng thẳng",
      bullets: [
        {
          title: "Nhận diện tư thế qua camera",
          description:
            "Phát hiện điểm khớp cơ thể theo thời gian thực trong mỗi hiệp.",
        },
        {
          title: "Đếm reps tự động",
          description:
            "Tập trung vào động tác, AIVO sẽ đếm từng lần lặp cho bạn.",
        },
        {
          title: "Hướng dẫn tư thế",
          description: "Gợi ý trực quan và âm thanh giúp bạn giữ đúng form.",
        },
        {
          title: "Tóm tắt buổi tập & điều khiển bằng giọng nói",
          description: "Điều khiển rảnh tay và xem tóm tắt ngay sau buổi tập.",
        },
      ],
      privacyNote:
        "Phân tích chuyển động qua camera được thiết kế xử lý trên thiết bị.",
    },
    nutrition: {
      title: "Biết rõ những gì bạn nạp vào.",
      subtitle:
        "Chụp bữa ăn, xem ước tính dinh dưỡng từ AI và giữ đúng mục tiêu của bạn.",
      bullets: [
        "Ghi nhật ký bữa ăn bằng ảnh",
        "Ước tính calo & theo dõi macro",
        "Kế hoạch bữa ăn và tổng quan dinh dưỡng hằng ngày",
      ],
      flowLabel: "Cách ghi bữa ăn hoạt động",
      flow: [
        "Ảnh món ăn",
        "AI phân tích",
        "Ước tính dinh dưỡng",
        "Bạn xác nhận",
        "Nhật ký bữa ăn",
      ],
      aiAnalysis: "AI Phân tích bữa ăn",
      mealName: "Bát gà nướng",
      estimateNote: "Ước tính minh họa • Xem lại trước khi lưu",
      kcal: "~550 kcal",
      protein: "Đạm",
      carbs: "Tinh bột",
      fat: "Chất béo",
    },
    dashboard: {
      title: "Nhìn toàn cảnh sức khỏe của bạn.",
      subtitle:
        "Gom mục tiêu tập luyện, hoạt động hằng ngày và xu hướng sức khỏe vào một góc nhìn rõ ràng.",
      overview: "Tổng quan 30 ngày",
      trends: "Xu hướng sức khỏe (30 ngày)",
      weight: "Cân nặng",
      muscle: "Cơ bắp",
      bodyFat: "Mỡ cơ thể",
      high: "Cao",
      mid: "TB",
      low: "Thấp",
      week1: "Tuần 1",
      week2: "Tuần 2",
      week3: "Tuần 3",
      week4: "Tuần 4",
      fitnessGoal: "Tiến độ mục tiêu tập luyện",
      workoutsCompleted: "4 / 5 buổi tập hằng tuần đã hoàn thành",
      dailyActivity: "Hoạt động hằng ngày",
      stepsToday: "Bước hôm nay",
      nutrition: "Dinh dưỡng",
      kcalLogged: "kcal đã ghi",
    },
    planner: {
      title: "Kế hoạch phù hợp với cuộc sống của bạn.",
      subtitle: "Sắp xếp gọn gàng buổi tập, bữa ăn và hoạt động mỗi ngày.",
      items: [
        {
          time: "07:00",
          name: "Bữa sáng",
          status: "Hoàn thành",
          action: "Xem",
        },
        {
          time: "09:00",
          name: "Tập luyện",
          status: "Hoàn thành",
          action: "Tóm tắt",
        },
        {
          time: "12:00",
          name: "Bữa trưa",
          status: "Chờ",
          action: "Ghi bữa ăn",
        },
        { time: "18:00", name: "Đi bộ", status: "Chờ", action: "Bắt đầu" },
      ],
    },
    privacy: {
      title: "Hành trình sức khỏe của riêng bạn.",
      subtitle:
        "AIVO được thiết kế để bạn làm chủ thông tin tập luyện và dinh dưỡng của mình.",
      cards: [
        {
          title: "Bạn làm chủ dữ liệu",
          description:
            "Xem lại và quản lý thông tin sức khỏe cá nhân bất cứ lúc nào.",
        },
        {
          title: "Quyền riêng tư camera",
          description:
            "Huấn luyện qua camera được thiết kế phân tích tư thế ngay trên thiết bị.",
        },
        {
          title: "AI minh bạch",
          description:
            "Ước tính dinh dưỡng có thể xem lại và chỉnh sửa trước khi lưu.",
        },
      ],
    },
    pricing: {
      badge: "BẢNG GIÁ",
      title: "Gói đơn giản, minh bạch",
      subtitle: "Một AI Coach cho cả bữa ăn lẫn buổi tập.",
      perMonth: "/ tháng",
      perYear: "hoặc 799.000đ / năm (Tiết kiệm 33%)",
      plans: [
        {
          name: "Miễn phí",
          tag: "MVP",
          description:
            "Bắt đầu xây dựng thói quen tập luyện và dinh dưỡng hằng ngày.",
          features: [
            "Ghi hoạt động & bữa ăn hằng ngày",
            "Tổng quan tiến trình cơ bản",
            "Gợi ý AI coach có giới hạn",
          ],
          cta: "Bắt đầu miễn phí",
        },
        {
          name: "AIVO Pro",
          tag: "Gói chủ lực • Phổ biến nhất",
          description:
            "Đầy đủ AI huấn luyện tập luyện và quét bữa ăn thông minh.",
          features: [
            "AI Coach không giới hạn (nhận diện tư thế & đếm reps)",
            "Quét bữa ăn & calo bằng AI",
            "Kế hoạch linh hoạt hằng ngày & hằng tuần",
            "Phân tích xu hướng sức khỏe 30 ngày",
          ],
          cta: "Chọn AIVO Pro",
        },
        {
          name: "Premium",
          tag: "Giai đoạn tiếp theo • Sắp ra mắt",
          description: "Cá nhân hóa sâu và trí tuệ AI sức khỏe thế hệ mới.",
          features: [
            "Mọi tính năng của AIVO Pro",
            "Phân tích hồi phục & chỉ số sinh học nâng cao",
            "Ưu tiên AI coach & thực đơn tùy chỉnh",
          ],
          cta: "Nhận thông báo",
        },
      ],
    },
    cta: {
      title: "Sẵn sàng xây dựng thói quen khỏe mạnh?",
      subtitle:
        "Bắt đầu hành trình với hướng dẫn tập luyện và dinh dưỡng cá nhân hóa.",
      primary: "Bắt đầu với AIVO",
      secondary: "Xem cách hoạt động",
    },
    faq: {
      title: "Câu hỏi thường gặp",
      items: [
        {
          question: "1. AIVO là gì?",
          answer:
            "AIVO là huấn luyện viên AI cá nhân cho fitness và dinh dưỡng, giúp bạn lên kế hoạch tập, theo dõi tư thế và ghi bữa ăn tại một nơi.",
        },
        {
          question: "2. AI huấn luyện tập luyện hoạt động thế nào?",
          answer:
            "Bằng camera của điện thoại, AIVO nhận diện điểm khớp cơ thể theo thời gian thực để hướng dẫn tư thế và theo dõi tiến độ.",
        },
        {
          question: "3. AIVO có đếm số lần tập không?",
          answer:
            "Có. AIVO tự động đếm reps cho các bài tập được hỗ trợ để bạn tập trung vào form.",
        },
        {
          question: "4. Phân tích món ăn bằng AI chính xác đến đâu?",
          answer:
            "Ước tính của AI là tham khảo và là điểm khởi đầu tiện lợi. Bạn có thể xem lại và điều chỉnh khẩu phần hoặc nguyên liệu trước khi lưu.",
        },
        {
          question: "5. Có cần thiết bị phòng gym không?",
          answer:
            "Không. AIVO thích ứng với môi trường của bạn, dù tập tại nhà với thể trọng hay tại phòng gym đầy đủ thiết bị.",
        },
        {
          question: "6. Tôi có thể tùy chỉnh kế hoạch tập không?",
          answer:
            "Có. Bạn có thể điều chỉnh lịch, ngày tập ưu tiên và mục tiêu bất cứ lúc nào.",
        },
        {
          question: "7. AIVO là ứng dụng y tế không?",
          answer:
            "Không. AIVO là bạn đồng hành chăm sóc sức khỏe nói chung, không phải ứng dụng y tế.",
        },
        {
          question: "8. Camera được sử dụng như thế nào?",
          answer:
            "Phân tích chuyển động qua camera được thiết kế xử lý trên thiết bị để đếm reps và góp ý tư thế theo thời gian thực.",
        },
      ],
    },
    footer: {
      tagline: "Người bạn đồng hành AI cho fitness và dinh dưỡng.",
      product: "Sản phẩm",
      resources: "Tài nguyên",
      legal: "Pháp lý",
      support: "Hỗ trợ",
      privacyPolicy: "Chính sách quyền riêng tư",
      terms: "Điều khoản dịch vụ",
      copyright: "© 2025 AIVO. All rights reserved.",
    },
  },
  en: {
    ...legacyEn,
    auth: {
      subtitle: "Your Health Overview",
      welcomeBack: "Welcome back",
      welcomeMobile: "Welcome to AIVO",
      signInSubtitle: "Sign in to your AIVO Health Intelligence account.",
      mobileSubtitle: "Personalized fitness, nutrition, and AI wellness.",
      continueWithGoogle: "Continue with Google",
      continueWithFacebook: "Continue with Facebook",
      or: "OR",
      emailAddress: "Email address",
      emailPlaceholder: "name@example.com",
      sendOtp: "Send OTP",
      resendOtp: "Resend OTP",
      enterOtp: "Enter the 6-digit code",
      otpSent:
        "One-time passcode sent to {email}. Check your inbox to continue.",
      verifyCode: "Verify code",
      verifying: "Verifying...",
      sending: "Sending...",
      changeEmail: "Change email",
      invalidEmail: "Please enter a valid email address.",
      invalidOtp: "Invalid or expired verification code.",
      legal: "By continuing, you agree to AIVO's {terms} and {privacy}.",
      terms: "Terms of Service",
      privacy: "Privacy Policy",
      support: "Support",
      signedInAs: "Signed in as {email}",
      signOut: "Sign out",
      checkingSession: "Checking your session...",
      sessionExpired: "Your session has expired. Please sign in again.",
      providerUnavailable: "This sign-in provider is not available.",
      rateLimited: "Too many requests. Please try again later.",
      networkUnavailable: "Network unavailable. Please try again.",
      emailDeliveryFailed:
        "Unable to send the verification code. Please try again.",
      retry: "Retry",
      policyDraft: "DRAFT — NOT FOR PUBLICATION",
      policyConsentTitle: "Terms & Privacy",
      policyConsentBody:
        "AIVO is a lifestyle tool, not a medical service; AI output is for reference only. Please read and accept the Terms of Service and Privacy Policy to continue.",
      policyConsentTerms: "Terms of Service",
      policyConsentPrivacy: "Privacy Policy",
      policyConsentAgree: "I agree",
      policyConsentDecline: "Later",
      policyNotice:
        "This is an internal draft document, not for publication, with placeholders that must be completed before release.",
    },
    nav: {
      dashboard: "Dashboard",
      fitness: "Fitness",
      wellness: "Wellness",
      goals: "Goals",
      reports: "Reports",
      settings: "Settings",
      home: "Home",
      dailyPlan: "Daily Plan",
      mealPlan: "Meal Plan",
      notifications: "Notifications",
      dateRange: "Date Range",
      features: "Features",
      howItWorks: "How It Works",
      aiCoach: "AI Coach",
      nutrition: "Nutrition",
      faq: "FAQ",
      signIn: "Sign In",
      getStarted: "Get Started",
      menu: "Toggle Menu",
    },
    hero: {
      badge: "AI-Powered Fitness & Nutrition",
      title: "Your Personal AI Fitness Coach. Built Around You.",
      subtitle:
        "Train smarter, eat better, and understand your progress with personalized AI coaching.",
      getStarted: "Get Started",
      exploreFeatures: "Explore Features",
      dashboard: "Health Dashboard",
      dailyActivity: "Daily Activity",
      active: "Active",
      goal: "Goal",
      onTrack: "On Track",
      aiCoach: "AI Coach",
      live: "Live",
      squat: "Squat",
      keepBackNeutral: "Keep your back neutral",
      aiNutrition: "AI Nutrition",
      estCalories: "Est. Calories",
      mealScan: "Meal Scan",
    },
    features: {
      title: "Everything You Need to Reach Your Goals",
      subtitle:
        "One intelligent companion for training, nutrition, and personal progress.",
      cards: {
        plans: {
          title: "Personalized Fitness Plans",
          description:
            "Adaptive weekly workout schedules built around your fitness level, available time, and personal goals.",
          mon: "Mon • Strength",
          done: "Done",
          wed: "Wed • Mobility",
          today: "Today",
        },
        coach: {
          title: "Real-Time AI Workout Coach",
          description:
            "Camera-based pose tracking counts repetitions automatically and provides live form guidance.",
          repCounter: "Rep Counter",
        },
        nutrition: {
          title: "Smarter Nutrition Tracking",
          description:
            "Snap a photo of your meal to get instant AI-estimated calories and macronutrient breakdowns.",
          mealScan: "Meal Scan",
        },
        progress: {
          title: "Understand Your Progress",
          description:
            "Visualize your consistency, weight trends, and daily activity completion in one clear dashboard.",
        },
      },
    },
    howItWorks: {
      title: "Your Fitness Journey, Simplified",
      steps: [
        {
          title: "Create Your Profile",
          description:
            "Share your goals, fitness level, and preferences in minutes.",
        },
        {
          title: "Get Your AI Plan",
          description:
            "Receive a tailored workout and nutrition routine built around your day.",
        },
        {
          title: "Train & Track",
          description:
            "Follow guided workouts with live rep counting and log meals with a photo.",
        },
        {
          title: "Review & Improve",
          description:
            "Track your trends and let AIVO refine your plan as you progress.",
        },
      ],
    },
    coach: {
      title: "Your AI Coach. Right in Your Pocket.",
      subtitle:
        "Turn your phone into an intelligent workout companion with camera-based movement tracking.",
      exercise: "Exercise",
      reps: "Reps",
      formHint: "Keep your back neutral",
      bullets: [
        {
          title: "Camera-based pose tracking",
          description:
            "Real-time skeletal keypoint detection during your sets.",
        },
        {
          title: "Automatic rep counting",
          description:
            "Focus on your movement while AIVO counts every repetition.",
        },
        {
          title: "Exercise form guidance",
          description:
            "Clear visual and audio cues to help you maintain proper posture.",
        },
        {
          title: "Workout summaries & voice controls",
          description:
            "Hands-free camera and voice controls with instant post-session recaps.",
        },
      ],
      privacyNote:
        "Camera-based movement analysis is designed to work on-device.",
    },
    nutrition: {
      title: "Know What's on Your Plate.",
      subtitle:
        "Capture your meal, review AI-estimated nutrition information, and stay aligned with your goals.",
      bullets: [
        "Photo-based meal logging",
        "Calorie estimates & macronutrient tracking",
        "Personalized meal plans & daily nutrition overview",
      ],
      flowLabel: "How Meal Logging Works",
      flow: [
        "Food photo",
        "AI analysis",
        "Estimated nutrition",
        "User confirmation",
        "Meal log",
      ],
      aiAnalysis: "AI Meal Analysis",
      mealName: "Grilled Chicken Bowl",
      estimateNote: "Illustrative estimates • Review before saving",
      kcal: "~550 kcal",
      protein: "Protein",
      carbs: "Carbs",
      fat: "Fat",
    },
    dashboard: {
      title: "See the Bigger Picture of Your Health.",
      subtitle:
        "Bring your fitness goals, daily activities, and health trends together in one clear view.",
      overview: "30-Day Overview",
      trends: "Body Health Trends (30 Days)",
      weight: "Weight",
      muscle: "Muscle",
      bodyFat: "Body Fat",
      high: "High",
      mid: "Mid",
      low: "Low",
      week1: "Week 1",
      week2: "Week 2",
      week3: "Week 3",
      week4: "Week 4",
      fitnessGoal: "Fitness Goal Progress",
      workoutsCompleted: "4 of 5 weekly workouts completed",
      dailyActivity: "Daily Activity",
      stepsToday: "Steps today",
      nutrition: "Nutrition",
      kcalLogged: "kcal logged",
    },
    planner: {
      title: "A Plan That Fits Your Life.",
      subtitle:
        "Stay organized with personalized daily workouts, meals, and activities.",
      items: [
        {
          time: "07:00",
          name: "Breakfast",
          status: "Completed",
          action: "View",
        },
        {
          time: "09:00",
          name: "Workout",
          status: "Completed",
          action: "Summary",
        },
        { time: "12:00", name: "Lunch", status: "Pending", action: "Log Meal" },
        { time: "18:00", name: "Walking", status: "Pending", action: "Start" },
      ],
    },
    privacy: {
      title: "Your Health Journey Is Personal.",
      subtitle:
        "AIVO is designed to give you control over your fitness and nutrition information.",
      cards: [
        {
          title: "User Control",
          description:
            "Review and manage your personal fitness and nutrition information at any time.",
        },
        {
          title: "Camera Privacy",
          description:
            "Camera-based coaching is designed around on-device pose analysis.",
        },
        {
          title: "Transparent AI",
          description:
            "Nutrition estimates can be reviewed and corrected before saving to your log.",
        },
      ],
    },
    pricing: {
      badge: "PRICING",
      title: "Simple, Transparent Plans",
      subtitle: "One AI Coach for Your Meals and Workouts.",
      perMonth: "/ tháng",
      perYear: "hoặc 799.000đ / năm (Tiết kiệm 33%)",
      plans: [
        {
          name: "Free",
          tag: "MVP",
          description:
            "Start building your daily fitness and nutrition routine.",
          features: [
            "Daily activity & meal logging",
            "Basic progress overview",
            "Limited AI coach suggestions",
          ],
          cta: "Get Started Free",
        },
        {
          name: "AIVO Pro",
          tag: "Gói chủ lực • Most Popular",
          description:
            "Full AI-powered workout coaching and smart meal tracking.",
          features: [
            "Unlimited AI Workout Coach (camera pose & rep counting)",
            "AI Meal & Calorie Scanner",
            "Adaptive daily & weekly plans",
            "Full 30-day health trend analytics",
          ],
          cta: "Choose AIVO Pro",
        },
        {
          name: "Premium",
          tag: "Giai đoạn tiếp theo • Coming Soon",
          description:
            "Deep personalization and next-generation AI health intelligence.",
          features: [
            "Everything in AIVO Pro",
            "Advanced recovery & biometric insights",
            "Priority AI coaching & custom meal plans",
          ],
          cta: "Notify Me",
        },
      ],
    },
    cta: {
      title: "Ready to Build a Healthier Routine?",
      subtitle:
        "Start your journey with personalized fitness and nutrition guidance.",
      primary: "Get Started with AIVO",
      secondary: "Explore How It Works",
    },
    faq: {
      title: "Frequently Asked Questions",
      items: [
        {
          question: "1. What is AIVO?",
          answer:
            "AIVO is an AI-powered personal fitness and nutrition coach that helps you plan workouts, track form, and log meals in one place.",
        },
        {
          question: "2. How does AI workout coaching work?",
          answer:
            "Using your phone's camera, AIVO detects body keypoints in real time to guide your posture and track your workout progress.",
        },
        {
          question: "3. Can AIVO count workout repetitions?",
          answer:
            "Yes. AIVO automatically counts repetitions for supported exercises so you can stay focused on your form.",
        },
        {
          question: "4. How accurate is AI food analysis?",
          answer:
            "AI food estimates are approximate and intended as a convenient starting point. You can review and adjust portions or ingredients before saving.",
        },
        {
          question: "5. Do I need gym equipment?",
          answer:
            "No. AIVO adapts to your environment, whether you are training at home with bodyweight or at a full gym.",
        },
        {
          question: "6. Can I customize my fitness plan?",
          answer:
            "Yes. You can adjust your schedule, preferred workout days, and fitness goals at any time.",
        },
        {
          question: "7. Is AIVO a medical application?",
          answer:
            "No. AIVO is a general fitness and nutrition wellness companion and is not a medical application.",
        },
        {
          question: "8. How is my camera used?",
          answer:
            "Camera-based movement analysis is designed to work on-device to provide real-time rep counting and form feedback.",
        },
      ],
    },
    footer: {
      tagline: "Your AI-powered fitness and nutrition companion.",
      product: "Product",
      resources: "Resources",
      legal: "Legal",
      support: "Support",
      privacyPolicy: "Privacy Policy",
      terms: "Terms of Service",
      copyright: "© 2025 AIVO. All rights reserved.",
    },
  },
};

export function formatMessage(
  template: string,
  values: Record<string, string>,
): string {
  return template.replace(
    /\{(\w+)\}/g,
    (_, key: string) => values[key] ?? `{${key}}`,
  );
}
