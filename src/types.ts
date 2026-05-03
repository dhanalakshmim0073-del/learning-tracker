export type ClassLevel = '6' | '7' | '8' | '9' | '10';
export type UserRole = 'student' | 'teacher';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  classLevel?: ClassLevel;
  completedLessons: string[];
  createdAt: string;
}

export interface Lesson {
  id: string;
  classLevel: ClassLevel;
  title: string;
  description: string;
  youtubeId: string;
  order: number;
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  answer: string;
}

export interface Test {
  id: string;
  classLevel: ClassLevel;
  title: string;
  weekNumber: number;
  questions: Question[];
}

export interface TestResult {
  id: string;
  userId: string;
  testId: string;
  testTitle: string;
  score: number;
  total: number;
  completedAt: string;
}

export interface Doubt {
  id: string;
  userId: string;
  userName: string;
  classLevel: ClassLevel;
  question: string;
  answer?: string;
  answeredBy?: string;
  status: 'open' | 'resolved';
  createdAt: string;
}
