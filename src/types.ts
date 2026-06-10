export interface StudentProfile {
  studentName: string;
  companyName: string;
  position: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  level: number;
  xp: number;
  gold: number;
  avatarId: string; // ID of the chosen character profile
  hasSetup: boolean; // Flag to check if setup is completed or if we show onboarding
}

export type SkillCategory =
  | 'technical'
  | 'softskills'
  | 'design'
  | 'problemsolving'
  | 'teamwork'
  | 'learning';

export interface SkillDefinition {
  id: SkillCategory;
  nameTh: string;
  nameEn: string;
  color: string;
  icon: string;
  description: string;
}

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  category: SkillCategory;
  difficulty: DifficultyLevel;
  date: string; // YYYY-MM-DD
  xpEarned: number;
  goldEarned: number;
  createdAt: string; // ISO String
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  cost: number;
  icon: string;
  type: 'buff' | 'potion' | 'cooldown' | 'custom';
}

export interface ClaimedReward {
  id: string;
  rewardId: string;
  title: string;
  cost: number;
  claimedAt: string; // ISO string
}

// Initial Standard Skills definitions
export const SKILLS_LIST: SkillDefinition[] = [
  {
    id: 'technical',
    nameTh: 'ความรู้ทางเทคนิคและเครื่องมือ',
    nameEn: 'Technical & Tools',
    color: '#3B82F6', // Blue
    icon: 'Terminal',
    description: 'ทักษะความรู้เฉพาะทาง การเขียนโปรแกรม การใช้อุปกรณ์ และเครื่องมือทำงานหลัก',
  },
  {
    id: 'softskills',
    nameTh: 'ทำงานร่วมกันและการสื่อสาร',
    nameEn: 'Communication & Interpersonal',
    color: '#10B981', // Emerald
    icon: 'MessageSquare',
    description: 'การพูดคุย ซักถาม นำเสนองาน เข้าประชุม และมนุษยสัมพันธ์กับพี่เลี้ยงหรือทีมร่วมงาน',
  },
  {
    id: 'design',
    nameTh: 'ความคิดสร้างสรรค์และการออกแบบ',
    nameEn: 'Design & Creativity',
    color: '#EC4899', // Pink
    icon: 'Palette',
    description: 'การออกแบบ UI/UX การวาดกราฟิก สไลด์พรีเซนต์ และการริเริ่มไอเดียตกแต่งสร้างสรรค์',
  },
  {
    id: 'problemsolving',
    nameTh: 'การคิดวิเคราะห์และแก้ปัญหา',
    nameEn: 'Analytical & Problem Solving',
    color: '#F59E0B', // Amber
    icon: 'ShieldAlert',
    description: 'การวิเคราะห์หาสาเหตุของบั๊กหรือปัญหา ค้นหาโซลูชัน และแก้ไขวิกฤตหน้างาน',
  },
  {
    id: 'teamwork',
    nameTh: 'การวางแผนและการทำงานทีม',
    nameEn: 'Planning & Teamwork',
    color: '#8B5CF6', // Purple
    icon: 'Users',
    description: 'การวางแผนจัดลำดับงาน (เช่น Kanban/Jira), การประเมินเวลาทำงาน และการช่วยเหลือทีม',
  },
  {
    id: 'learning',
    nameTh: 'การเรียนรู้และเปิดรับสิ่งใหม่',
    nameEn: 'Learning & Adaptation',
    color: '#14B8A6', // Teal
    icon: 'GraduationCap',
    description: 'การศึกษาค้นคว้าประเด็นใหม่ด้วยตนเอง การฝึกฝนฟังก์ชันหรือเทคโนโลยีที่ไม่เคยกดใช้มาก่อน',
  },
];
