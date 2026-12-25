import type { LandingIconName } from "./LandingIcon";

export const navigation = [
  ["Features", "features"],
  ["How It Works", "how-it-works"],
  ["AI Coach", "ai-coach"],
  ["Nutrition", "nutrition"],
  ["FAQ", "faq"],
] as const;

export const features: Array<{
  icon: LandingIconName;
  title: string;
  description: string;
}> = [
  {
    icon: "calendar",
    title: "Personalized Fitness Plans",
    description:
      "Adaptive weekly workout schedules built around your fitness level, available time, and personal goals.",
  },
  {
    icon: "camera",
    title: "Real-Time AI Workout Coach",
    description:
      "Camera-based pose tracking to count repetitions and provide live form guidance.",
  },
  {
    icon: "plate",
    title: "Smarter Nutrition Tracking",
    description:
      "Photo-based meal logging with AI-estimated calories and macronutrient breakdowns.",
  },
  {
    icon: "chart",
    title: "Understand Your Progress",
    description:
      "Visualize your consistency, weight trends, and daily activity completion in one clear dashboard.",
  },
];

export const steps = [
  [
    "Create Your Profile",
    "Share your goals, fitness level, and preferences in minutes.",
  ],
  [
    "Get Your AI Plan",
    "A tailored workout and nutrition routine built around your day.",
  ],
  [
    "Train & Track",
    "Guided workouts, movement tracking, and photo-based meal logging.",
  ],
  [
    "Review & Improve",
    "Track your trends and refine your plan as you progress.",
  ],
] as const;

export const coachBenefits = [
  [
    "Camera-based pose tracking",
    "Real-time skeletal keypoint detection during your sets.",
  ],
  ["Automatic rep counting", "Stay focused on your movement, not the numbers."],
  [
    "Exercise form guidance",
    "Clear cues designed to help you maintain proper posture.",
  ],
  [
    "Workout summaries & voice controls",
    "Hands-free controls and a clear post-session recap.",
  ],
] as const;

export const questions = [
  [
    "What is AIVO?",
    "AIVO is an AI-powered personal fitness and nutrition companion in development. This page previews planned workout coaching, nutrition tools, and progress tracking; account sign-in is available today.",
  ],
  [
    "How does AI workout coaching work?",
    "The planned coaching experience uses your phone’s camera to detect body keypoints on-device, guide posture, and track supported movements. The previews here do not activate your camera.",
  ],
  [
    "Can AIVO count workout repetitions?",
    "Automatic rep counting is planned for supported exercises. The rep counters shown on this page are illustrative, not a live workout session.",
  ],
  [
    "How accurate is AI food analysis?",
    "AI food estimates are approximate and are not a substitute for professional dietary advice. The planned flow lets you review portions and ingredients before saving. The meal figures on this page are illustrative.",
  ],
  [
    "Do I need gym equipment?",
    "AIVO is being designed for both bodyweight training at home and equipment-based workouts in the gym. Your available equipment will help shape your plan.",
  ],
  [
    "Can I customize my fitness plan?",
    "Customizable schedules, preferred workout days, and fitness goals are part of the planned experience. Full fitness-plan customization is not yet available.",
  ],
  [
    "Is AIVO a medical application?",
    "No. AIVO is a general fitness and nutrition wellness companion, not a medical application. It does not diagnose or treat medical conditions. Consult a qualified professional for medical advice.",
  ],
  [
    "How is my camera used?",
    "Camera-based movement analysis is designed to stay on-device. This landing page never requests camera access and never uploads raw camera frames.",
  ],
] as const;

export const plannerItems: Array<{
  id: string;
  time: string;
  title: string;
  icon: LandingIconName;
  status: string;
  action: string;
  detail: string;
}> = [
  {
    id: "breakfast",
    time: "07:00",
    title: "Breakfast",
    icon: "plate",
    status: "Completed",
    action: "View",
    detail:
      "Breakfast preview: a balanced morning meal in an illustrative daily plan. No meal has been logged to your account.",
  },
  {
    id: "workout",
    time: "09:00",
    title: "Workout",
    icon: "calendar",
    status: "Completed",
    action: "Summary",
    detail:
      "Workout preview: a sample strength session with movement feedback and a post-session recap. No real workout data is recorded here.",
  },
  {
    id: "lunch",
    time: "12:00",
    title: "Lunch",
    icon: "plate",
    status: "Pending",
    action: "Log Meal",
    detail: "",
  },
  {
    id: "walking",
    time: "18:00",
    title: "Walking",
    icon: "walk",
    status: "Pending",
    action: "Start",
    detail: "",
  },
];
