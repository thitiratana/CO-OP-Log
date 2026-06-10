import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trophy, 
  BookOpen, 
  ShoppingBag, 
  FileText, 
  HelpCircle, 
  RotateCcw
} from 'lucide-react';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import RewardShop from './components/RewardShop';
import ReportExporter from './components/ReportExporter';
import { StudentProfile, DailyQuest, ClaimedReward } from './types';
import { playSound } from './utils/sound';

export default function App() {
  // 1. Core Persistent State
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [quests, setQuests] = useState<DailyQuest[]>([]);
  const [claimedRewards, setClaimedRewards] = useState<ClaimedReward[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'shop' | 'exporter'>('dashboard');
  const [loading, setLoading] = useState(true);

  // Load from localStorage on Mount
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('coop_student_profile');
      const savedQuests = localStorage.getItem('coop_daily_quests');
      const savedClaims = localStorage.getItem('coop_claimed_rewards');

      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }
      if (savedQuests) {
        setQuests(JSON.parse(savedQuests));
      }
      if (savedClaims) {
        setClaimedRewards(JSON.parse(savedClaims));
      }
    } catch (e) {
      console.error('Failed to load local state:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save profile helper
  const saveProfile = (newProfile: StudentProfile) => {
    setProfile(newProfile);
    localStorage.setItem('coop_student_profile', JSON.stringify(newProfile));
  };

  // Save quests helper
  const saveQuests = (newQuests: DailyQuest[]) => {
    setQuests(newQuests);
    localStorage.setItem('coop_daily_quests', JSON.stringify(newQuests));
  };

  // Save claim log helper
  const saveClaims = (newClaims: ClaimedReward[]) => {
    setClaimedRewards(newClaims);
    localStorage.setItem('coop_claimed_rewards', JSON.stringify(newClaims));
  };

  // 2. Action Handlers
  const handleOnboardingComplete = (newProfile: StudentProfile) => {
    saveProfile(newProfile);
  };

  // Add Daily Log Quest
  const handleAddQuest = (quest: DailyQuest) => {
    const updatedQuests = [quest, ...quests];
    saveQuests(updatedQuests);

    if (profile) {
      // Calculate XP, Level, Gold accumulation
      let newXp = profile.xp + quest.xpEarned;
      let newLevel = profile.level;
      let newGold = profile.gold + quest.goldEarned;
      
      let xpForNext = newLevel * 500;
      while (newXp >= xpForNext) {
        newXp -= xpForNext;
        newLevel += 1;
        xpForNext = newLevel * 500;
      }

      const updatedProfile: StudentProfile = {
        ...profile,
        xp: newXp,
        level: newLevel,
        gold: newGold
      };
      saveProfile(updatedProfile);
    }
  };

  // Edit Daily Log Quest
  const handleEditQuest = (updatedQuest: DailyQuest) => {
    const index = quests.findIndex(q => q.id === updatedQuest.id);
    if (index === -1) return;

    const oldQuest = quests[index];
    const updatedQuests = [...quests];
    updatedQuests[index] = updatedQuest;
    saveQuests(updatedQuests);

    // Adjust Profile XP and Gold back & forth according to differences
    if (profile) {
      const xpDifference = updatedQuest.xpEarned - oldQuest.xpEarned;
      const goldDifference = updatedQuest.goldEarned - oldQuest.goldEarned;
      
      let newXp = profile.xp + xpDifference;
      let newGold = profile.gold + goldDifference;
      let newLevel = profile.level;

      // Ensure stats don't drop below zero
      if (newXp < 0) newXp = 0;
      if (newGold < 0) newGold = 0;

      // Handle re-scaling levels
      let xpForNext = newLevel * 500;
      while (newXp >= xpForNext) {
        newXp -= xpForNext;
        newLevel += 1;
        xpForNext = newLevel * 500;
      }

      const updatedProfile: StudentProfile = {
        ...profile,
        xp: newXp,
        level: newLevel,
        gold: newGold
      };
      saveProfile(updatedProfile);
    }
  };

  // Delete Daily Log Quest
  const handleDeleteQuest = (id: string) => {
    const targetQuest = quests.find(q => q.id === id);
    if (!targetQuest) return;

    if (confirm('คุณแน่ใจหรือไม่ที่จะทำการลบบันทึกภารกิจข้อนี้? คะแนน XP และเหรียญทองที่คุณได้รับจะถูกหักออกตามระดับความยาก')) {
      const updatedQuests = quests.filter(q => q.id !== id);
      saveQuests(updatedQuests);

      if (profile) {
        let newXp = profile.xp - targetQuest.xpEarned;
        let newGold = profile.gold - targetQuest.goldEarned;
        let newLevel = profile.level;

        // Scale Level back down if needed
        while (newXp < 0 && newLevel > 1) {
          newLevel -= 1;
          newXp += newLevel * 500;
        }

        if (newXp < 0) newXp = 0;
        if (newGold < 0) newGold = 0;

        const updatedProfile: StudentProfile = {
          ...profile,
          xp: newXp,
          level: newLevel,
          gold: newGold
        };
        saveProfile(updatedProfile);
      }
    }
  };

  // Deduct Gold on Store claim purchase
  const handleDeductGold = (amount: number): boolean => {
    if (!profile || profile.gold < amount) return false;
    
    const updatedProfile: StudentProfile = {
      ...profile,
      gold: profile.gold - amount
    };
    saveProfile(updatedProfile);
    return true;
  };

  // Add Item purchase Claim
  const handleClaimReward = (claimed: ClaimedReward) => {
    const updatedClaims = [claimed, ...claimedRewards];
    saveClaims(updatedClaims);
  };

  const handleClearClaims = () => {
    if (confirm('ล้างประวัติการแลกทั้งหมดใช่หรือไม่ (ไม่คืนทอง)')) {
      saveClaims([]);
    }
  };

  // Reset System / Clear Profile
  const handleResetSystem = () => {
    if (confirm('⚠️ คำเตือน: คุณต้องการรีเซ็ตแอปพลิเคชันเพื่อเริ่มใหม่ใช่หรือไม่? ข้อมูลบันทึก เลเวล อาวาตาร์ และทองของคุณทั้งหมดจะถูกลบและย้อนกลับทั้งหมด')) {
      playSound('delete');
      localStorage.removeItem('coop_student_profile');
      localStorage.removeItem('coop_daily_quests');
      localStorage.removeItem('coop_claimed_rewards');
      localStorage.removeItem('coop_custom_rewards');
      setProfile(null);
      setQuests([]);
      setClaimedRewards([]);
      setActiveTab('dashboard');
    }
  };

  // Tab Activation Click sound helper
  const handleTabClick = (tab: 'dashboard' | 'shop' | 'exporter') => {
    setActiveTab(tab);
    playSound('click');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a1c2c] via-[#4a192c] to-[#121420] flex flex-col items-center justify-center space-y-3 font-sans">
        <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(34,211,238,0.4)]" />
        <span className="text-xs text-cyan-400 font-bold font-mono tracking-widest animate-pulse">LOADING CO-OP ADVENTURE...</span>
      </div>
    );
  }

  // Render Onboarding if no setup exists
  if (!profile || !profile.hasSetup) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1c2c] via-[#4a192c] to-[#121420] text-slate-100 flex flex-col pb-16 relative overflow-x-hidden font-sans" id="app-root">
      {/* Dynamic Background SVG grid pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
      
      {/* 1. Header / Navbar Navigation */}
      <header className="bg-white/5 backdrop-blur-xl border-b border-white/10 sticky top-0 z-30 select-none print:hidden" id="app-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between">
            
            {/* Logo area */}
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-400 to-purple-500 text-slate-900 flex items-center justify-center font-bold text-sm shadow-lg shadow-cyan-500/20 border border-white/20">
                🎮
              </span>
              <div className="leading-none">
                <h1 className="text-sm font-black text-white tracking-wide font-display">
                  Co-op Quest Log
                </h1>
                <span className="text-[9px] text-cyan-400/80 font-mono font-bold tracking-widest uppercase">
                  Skill Progression V1.0
                </span>
              </div>
            </div>

            {/* Middle Nav Links Toggle */}
            <nav className="flex items-center gap-1 sm:gap-1.5" id="navbar-tabs">
              <button
                onClick={() => handleTabClick('dashboard')}
                className={`flex items-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition ${
                  activeTab === 'dashboard'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_12px_rgba(34,211,238,0.15)]'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
                id="tab-dashboard"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">ไดอารี่ภารกิจ</span><span className="sm:hidden">บันทึก</span>
              </button>

              <button
                onClick={() => handleTabClick('shop')}
                className={`flex items-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition ${
                  activeTab === 'shop'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
                id="tab-shop"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">ร้านค้าโรงเตี๊ยม</span><span className="sm:hidden">โรงเตี๊ยม</span>
              </button>

              <button
                onClick={() => handleTabClick('exporter')}
                className={`flex items-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition ${
                  activeTab === 'exporter'
                    ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[0_0_12px_rgba(168,85,247,0.15)]'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
                id="tab-exporter"
              >
                <FileText className="w-4 h-4" />
                <span className="hidden sm:inline">สรุปรายงานวิชาการ</span><span className="sm:hidden">ส่งออก</span>
              </button>
            </nav>

            {/* Quick Actions / Reset Profile */}
            <div className="flex items-center gap-2">
              <div className="hidden lg:flex items-center gap-1 bg-white/5 border border-white/10 py-1.5 px-3 rounded-xl text-[10px] text-white/70 font-mono">
                <span className="opacity-60">⚡ Active Session:</span>
                <span className="font-bold text-cyan-400">{quests.length} เควส</span>
              </div>

              <button
                type="button"
                onClick={handleResetSystem}
                className="p-2 text-white/30 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition border border-transparent hover:border-white/10"
                title="รีเซ็ตโปรไฟล์นักศึกษา เริ่มต้นใหม่ (Reset Profile)"
                id="btn-reset-system"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* 2. Primary Tab View Sections */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-6 flex-grow" id="app-content-frame">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <Dashboard 
                profile={profile}
                quests={quests}
                onAddQuest={handleAddQuest}
                onEditQuest={handleEditQuest}
                onDeleteQuest={handleDeleteQuest}
              />
            </motion.div>
          )}

          {activeTab === 'shop' && (
            <motion.div
              key="shop"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <RewardShop 
                gold={profile.gold}
                onDeductGold={handleDeductGold}
                claimedRewards={claimedRewards}
                onClaimReward={handleClaimReward}
                onClearClaims={handleClearClaims}
              />
            </motion.div>
          )}

          {activeTab === 'exporter' && (
            <motion.div
              key="exporter"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <ReportExporter 
                profile={profile}
                quests={quests}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

    </div>
  );
}
