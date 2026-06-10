import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  Tooltip 
} from 'recharts';
import { 
  Sparkles, 
  Plus, 
  Trophy, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  TrendingUp, 
  Briefcase, 
  Calendar, 
  Building 
} from 'lucide-react';
import { DailyQuest, StudentProfile, SKILLS_LIST, SkillCategory, DifficultyLevel } from '../types';
import { playSound } from '../utils/sound';

interface DashboardProps {
  profile: StudentProfile;
  quests: DailyQuest[];
  onAddQuest: (quest: DailyQuest) => void;
  onEditQuest: (updated: DailyQuest) => void;
  onDeleteQuest: (id: string) => void;
}

export default function Dashboard({
  profile,
  quests,
  onAddQuest,
  onEditQuest,
  onDeleteQuest
}: DashboardProps) {
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('technical');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('easy');
  const [customDate, setCustomDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  // Edit State
  const [editingQuestId, setEditingQuestId] = useState<string | null>(null);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Level Up Celebration state
  const [showLevelUpVisual, setShowLevelUpVisual] = useState(false);
  const [oldLevel, setOldLevel] = useState(1);
  const [newLevel, setNewLevel] = useState(1);

  // Calculate Radar Chart Data
  const radarData = useMemo(() => {
    return SKILLS_LIST.map(skill => {
      // Find all quests in this category
      const questsInCat = quests.filter(q => q.category === skill.id);
      
      // Calculate total points based on difficulty multipliers
      // Easy = 1 pt, Medium = 2 pts, Hard = 3 pts
      const totalPoints = questsInCat.reduce((sum, q) => {
        const points = q.difficulty === 'easy' ? 1 : q.difficulty === 'medium' ? 2 : 3;
        return sum + points;
      }, 0);

      return {
        subject: skill.nameTh.length > 15 ? skill.nameTh.slice(0, 15) + '...' : skill.nameTh,
        subjectEn: skill.nameEn,
        value: totalPoints,
        questsCount: questsInCat.length
      };
    });
  }, [quests]);

  // Handle Quest Creation
  const handleSubmitQuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Calculate XP and Gold Rewards
    const difficultyMultiplier = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3;
    const xpEarned = difficultyMultiplier * 100;
    const goldEarned = difficulty === 'easy' ? 20 : difficulty === 'medium' ? 50 : 100;

    const newQuest: DailyQuest = {
      id: editingQuestId || `quest-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      category,
      difficulty,
      date: customDate,
      xpEarned,
      goldEarned,
      createdAt: new Date().toISOString()
    };

    if (editingQuestId) {
      // Editing
      onEditQuest(newQuest);
      setEditingQuestId(null);
      playSound('complete');
    } else {
      // Adding new
      // Check for level up after adding this quest's XP
      let currentXp = profile.xp + xpEarned;
      let currentLevel = profile.level;
      let neededXp = currentLevel * 500;
      let triggerLevelUp = false;

      while (currentXp >= neededXp) {
        currentXp -= neededXp;
        currentLevel += 1;
        neededXp = currentLevel * 500;
        triggerLevelUp = true;
      }

      if (triggerLevelUp) {
        setOldLevel(profile.level);
        setNewLevel(currentLevel);
        setShowLevelUpVisual(true);
        playSound('levelUp');
      } else {
        playSound('complete');
      }

      onAddQuest(newQuest);
    }

    // Reset Form
    setTitle('');
    setDescription('');
    setCategory('technical');
    setDifficulty('easy');
    setCustomDate(new Date().toISOString().split('T')[0]);
  };

  // Trigger editing mode
  const handleStartEdit = (q: DailyQuest) => {
    setEditingQuestId(q.id);
    setTitle(q.title);
    setDescription(q.description);
    setCategory(q.category);
    setDifficulty(q.difficulty);
    setCustomDate(q.date);
    playSound('click');
  };

  const handleCancelEdit = () => {
    setEditingQuestId(null);
    setTitle('');
    setDescription('');
    setCategory('technical');
    setDifficulty('easy');
    setCustomDate(new Date().toISOString().split('T')[0]);
    playSound('click');
  };

  // Filter & Search quests
  const filteredQuests = useMemo(() => {
    return quests.filter(q => {
      const matchSearch = q.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          q.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory = filterCategory === 'all' || q.category === filterCategory;
      return matchSearch && matchCategory;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [quests, searchTerm, filterCategory]);

  return (
    <div className="space-y-6" id="dashboard-root">
      
      {/* 1. Header Hero Stat Display (Level / XP Bar / Gold Card) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="dashboard-hero-section">
        
        {/* Profile RPG badge card */}
        <div className="md:col-span-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 flex items-center gap-4 shadow-xl" id="dashboard-profile-card">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-500 text-slate-950 flex items-center justify-center text-2xl shadow-lg border border-white/10 select-none">
            🎓
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-extrabold text-white truncate font-sans">
              {profile.studentName || 'นิรนามผู้เดินทาง'}
            </h2>
            <div className="text-xs text-cyan-400 font-bold flex items-center gap-1.5 mt-0.5">
              <Briefcase className="w-3.5 h-3.5 text-cyan-400" />
              {profile.position}
            </div>
            <div className="text-[10px] text-slate-300 font-medium flex items-center gap-1.5 mt-0.5">
              <Building className="w-3.5 h-3.5 text-slate-400" />
              {profile.companyName}
            </div>
          </div>
        </div>

        {/* Level & XP progression tracker */}
        <div className="md:col-span-5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-xl" id="dashboard-xp-card">
          <div className="flex justify-between items-center mb-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-300 uppercase tracking-wide">
              <Trophy className="w-4 h-4 text-cyan-400 animate-pulse" /> ระดับนักปฏิบัติการ (Intern Level)
            </span>
            <span className="text-xs font-mono font-bold bg-cyan-400/10 text-cyan-300 border border-cyan-400/20 px-2.5 py-0.5 rounded-lg select-none">
              LEVEL {profile.level}
            </span>
          </div>

          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="h-4 w-full bg-white/5 rounded-lg overflow-hidden border border-white/10 relative">
              <div 
                className="h-full bg-gradient-to-r from-cyan-400 to-teal-400 transition-all duration-500 shadow-[0_0_12px_rgba(34,211,238,0.5)]" 
                style={{ width: `${Math.min(100, (profile.xp / (profile.level * 500)) * 100)}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold font-mono text-white select-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                XP: {profile.xp} / {profile.level * 500} ({Math.round((profile.xp / (profile.level * 500)) * 100)}%)
              </span>
            </div>
            <div className="text-[10px] text-slate-400 leading-tight">
              🎮 เควสความยากระดับ ยากมาก ได้รับ +300 XP ช่วยเพิ่มเลเวลอย่างรวดเร็ว!
            </div>
          </div>
        </div>

        {/* Currency gold coins card */}
        <div className="md:col-span-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-xl flex items-center justify-between" id="dashboard-gold-card">
          <div className="space-y-1">
            <div className="text-[10px] font-bold text-slate-450 uppercase tracking-widest leading-none">เงินรางวัลในเกม</div>
            <div className="text-2xl font-black font-mono tracking-tight text-white">{profile.gold} <span className="text-xs text-amber-400 font-bold">Gold</span></div>
            <div className="text-[9px] text-slate-450 font-sans mt-0.5">นำไปช้อปปิ้งแลกของคลายความเครียดได้ด้านบน!</div>
          </div>
          <div className="w-12 h-12 bg-amber-400/10 rounded-2xl flex items-center justify-center text-2xl border border-amber-400/20 shadow-lg animate-bounce select-none">
            🪙
          </div>
        </div>

      </div>

      {/* 2. Visual Skill Radar Diagram & Quest Creator Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="dashboard-middle-section">
        
        {/* Left Side: Quest Form */}
        <div className="lg:col-span-5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-xl" id="quest-form-section">
          <div className="flex items-center gap-1.5 border-b border-white/5 pb-3 mb-4 select-none">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] animate-pulse" />
            <h3 className="text-sm font-extrabold text-white tracking-wider uppercase font-display">
              {editingQuestId ? '🎯 อัพเดตแก้ไขรายละเอียดภารกิจ' : '📝 บันทึกภารกิจรายวัน (Add Daily Quest)'}
            </h3>
          </div>

          <form onSubmit={handleSubmitQuest} className="space-y-4">
            
            {/* Title */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-350 uppercase block">หัวข้องาน/ภารกิจหลัก (ชื่องานสั้นกระชับ)</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="เช่น เขียนโค้ดหน้า Login ด้วย React, สรุปประชุมผู้ถือหุ้น"
                className="w-full bg-white/5 hover:bg-white/15 focus:bg-white/10 text-xs text-white placeholder-white/30 border border-white/10 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/10 rounded-xl px-3.5 py-2.5 outline-none transition"
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-350 uppercase block">รายละเอียดหรือสิ่งที่คุณได้เรียนรู้ (สั้นๆ)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="เช่น ออกแบบหน้าจอตอบรับ รองรับการป้อนรหัส ปรับแต่ง Tailwind CSS พบนอบน้อมกับพี่เลี้ยง"
                rows={3}
                className="w-full bg-white/5 hover:bg-white/15 focus:bg-white/10 text-xs text-white placeholder-white/30 border border-white/10 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/10 rounded-xl px-3.5 py-2.5 outline-none transition resize-none"
              />
            </div>

            {/* Dropdowns Category & Difficulty */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-350 uppercase block">หมวดหมู่ทักษะหลักที่ใช้</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="w-full bg-[#1e1a2d] text-xs text-white border border-white/10 focus:border-cyan-450 rounded-xl px-3.5 py-2.5 outline-none transition"
                >
                  {SKILLS_LIST.map(skill => (
                    <option key={skill.id} value={skill.id} className="bg-[#1a1c2c]">{skill.nameTh}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-350 uppercase block">ระดับความยากของงาน</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                  className="w-full bg-[#1e1a2d] text-xs text-white border border-white/10 focus:border-cyan-450 rounded-xl px-3.5 py-2.5 outline-none transition"
                >
                  <option value="easy" className="bg-[#1a1c2c]">ง่ายภารกิจทั่วไป (+100 XP, +20 G)</option>
                  <option value="medium" className="bg-[#1a1c2c]">ปานกลางต้องปรับแก้ (+200 XP, +50 G)</option>
                  <option value="hard" className="bg-[#1a1c2c]">ยากมากประยุกต์ท้าทาย (+300 XP, +100 G)</option>
                </select>
              </div>
            </div>

            {/* Custom Log Date */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-350 uppercase block">วันที่ปฏิบัติงาน</label>
              <div className="relative">
                <input
                  type="date"
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="w-full bg-white/5 hover:bg-white/15 focus:bg-white/10 text-xs text-white border border-white/10 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/10 rounded-xl px-3.5 py-2.5 outline-none transition"
                  required
                />
              </div>
            </div>

            {/* Submission Buttons */}
            <div className="pt-2 flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-500 hover:to-indigo-600 text-slate-900 font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/15 transition border border-white/10"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {editingQuestId ? 'บันทึกแก้ไขข้อมูล' : 'ส่งสำนักภารกิจ! (Complete Quest)'}
              </button>

              {editingQuestId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="bg-white/10 hover:bg-white/15 text-slate-200 border border-white/10 font-bold py-3 px-4 rounded-xl text-xs transition"
                >
                  ยกเลิก
                </button>
              )}
            </div>

          </form>
        </div>

        {/* Right Side: Radar Chart */}
        <div className="lg:col-span-7 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-xl flex flex-col justify-between" id="radar-chart-section">
          <div>
            <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-2 select-none">
              <h3 className="text-sm font-extrabold text-white tracking-wider uppercase flex items-center gap-1.5 font-display">
                <TrendingUp className="w-4 h-4 text-cyan-400" /> กราฟใยแมงมุมพัฒนาทักษะ (Skill Progression Radar)
              </h3>
              <span className="text-[10px] text-slate-350 font-sans">
                อัพเดตค่าคะแนนแบบนาทีต่อนาที
              </span>
            </div>
            <p className="text-[11px] text-slate-455 max-w-lg mb-4">
              ความแข็งแกร่งของแต่ละด้าน วัดจากจำนวนภารกิจแยกตามระดับความยากที่คุณได้เข้าจดบันทึกไว้สะสม
            </p>
          </div>

          {/* Recharts radar render */}
          <div className="w-full h-[250px] relative mt-2 flex items-center justify-center font-sans text-white" id="radar-chart-wrapper">
            {quests.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-450 p-8 text-center space-y-2 select-none">
                <div className="w-12 h-12 bg-cyan-400/10 rounded-full flex items-center justify-center text-xl text-cyan-400 animate-pulse border border-cyan-400/20">
                  🔮
                </div>
                <div className="text-xs font-bold text-white">ไม่มีข้อมูลเพียงพอสำหรับแสดงเรดาร์ชาร์ต</div>
                <p className="text-[10px] text-slate-450 max-w-xs leading-relaxed">
                  เมื่อคุณส่งจดบันทึกในหมวดหมู่ทักษะต่างๆ กราฟใยแมงมุมนี้จะกระจายตัวขยายพลังทันที!
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.12)" />
                  <PolarAngleAxis 
                    dataKey="subject" 
                    tick={{ fill: '#e2e8f0', fontSize: 10, fontWeight: '600' }}
                  />
                  <PolarRadiusAxis 
                    angle={30} 
                    domain={[0, 'auto']} 
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 9 }}
                  />
                  <Radar 
                    name="คะแนนทักษะของคุณ" 
                    dataKey="value" 
                    stroke="#22d3ee" 
                    fill="#06b6d4" 
                    fillOpacity={0.45} 
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-950 text-white rounded-lg p-2 text-[10px] border border-white/10 shadow-2xl font-mono">
                            <p className="font-bold text-cyan-400">{data.subjectEn}</p>
                            <p className="text-white font-semibold mt-0.5">รวมจุดทักษะ: {data.value} HP</p>
                            <p className="text-slate-400">จดแล้วทั้งหมด: {data.questsCount} เควส</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="text-[10px] text-slate-455 pt-3 border-t border-white/5 text-center select-none" id="radar-footer">
            💡 ทักษะแต่ละด้านจะถูกคำนวณสะสมเพื่อให้ผู้ใช้วัดดูขีดประเมินตัวชี้วัด (KPI) เพื่อกรอกลงเล่มรายงานได้โดยง่าย
          </div>

        </div>

      </div>

      {/* 3. History Log Database Table view */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-xl" id="history-log-section">
        
        {/* Controls header */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center border-b border-white/5 pb-4 mb-4 select-none">
          <div>
            <h3 className="text-sm font-extrabold text-white tracking-wider uppercase flex items-center gap-1.5 font-display">
              📚 คิลเลอร์ไดอารี่ บันทึกการฝึกปฏิบัติงานย้อนหลัง
            </h3>
            <span className="text-[10px] text-slate-400 font-sans mt-0.5">
              แสดงผลลัพธ์ทั้งหมดอิงตามข้อมูลสตรีมของคุณ
            </span>
          </div>

          {/* Search Box / Dropdown controls */}
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <div className="relative flex-1 sm:flex-none">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="พิมพ์ค้นหาเควส..."
                className="w-full sm:w-44 bg-white/5 hover:bg-white/10 focus:bg-white/10 text-[11px] text-white placeholder-white/30 border border-white/10 focus:border-cyan-400 rounded-xl pl-8 pr-3 py-1.5 outline-none transition"
              />
            </div>

            <div className="relative">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-[#1e1a2d] text-[11px] text-white border border-white/10 focus:border-cyan-400 rounded-xl px-2.5 py-1.5 outline-none transition"
              >
                <option value="all" className="bg-[#1a1c2c]">ทุกหมวดทักษะ</option>
                {SKILLS_LIST.map(skill => (
                  <option key={skill.id} value={skill.id} className="bg-[#1a1c2c]">{skill.nameTh.slice(0, 15)}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Real logs timeline list or table */}
        {filteredQuests.length === 0 ? (
          <div className="text-center py-12 px-4 text-slate-400 flex flex-col items-center justify-center space-y-2 select-none">
            <Calendar className="w-10 h-10 text-white/30 animate-bounce" />
            <div className="text-xs font-bold text-white">ไม่พบรายการบันทึกงาน</div>
            <p className="text-[10px] text-slate-450 max-w-xs">
              {quests.length === 0 
                ? 'เริ่มต้นประเดิมความคืบหน้าด้วยการส่งฟอร์มบันทึกด้านบนได้ทันที!' 
                : 'ไม่พบรายการที่ตรงกับคำค้นหาหรือตัวกรอง ลองเปลี่ยนเงื่อนไขการกรอง'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto" id="table-scroll-container">
            <table className="w-full border-collapse text-left text-xs text-slate-350 font-sans">
              <thead>
                <tr className="border-b border-white/10 text-white font-bold text-[10px] tracking-wider bg-white/5">
                  <th className="py-2.5 px-3 rounded-l-xl w-[100px]">วันที่</th>
                  <th className="py-2.5 px-3 max-w-xs">รายการภารกิจ</th>
                  <th className="py-2.5 px-3">หมวดทักษะ</th>
                  <th className="py-2.5 px-2 text-center">ความยาก</th>
                  <th className="py-2.5 px-3 text-right">รางวัลรับแล้ว</th>
                  <th className="py-2.5 px-3 rounded-r-xl text-center w-[100px]">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-sans text-slate-300">
                {filteredQuests.map((q) => {
                  const skillObj = SKILLS_LIST.find(s => s.id === q.category);
                  
                  return (
                    <tr key={q.id} className="hover:bg-white/5 transition duration-150">
                      <td className="py-3 px-3 font-mono text-[10px] text-slate-400 whitespace-nowrap">
                        {q.date}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-extrabold text-white text-sm">{q.title}</div>
                        {q.description && (
                          <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{q.description}</div>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {skillObj ? (
                          <span 
                            className="text-[10px] font-black px-2.5 py-0.5 rounded-full border"
                            style={{ backgroundColor: `${skillObj.color}15`, color: skillObj.color, borderColor: `${skillObj.color}30` }}
                          >
                            {skillObj.nameTh.split(' ')[0]}
                          </span>
                        ) : (
                          q.category
                        )}
                      </td>
                      <td className="py-3 px-2 text-center whitespace-nowrap">
                        {q.difficulty === 'easy' && (
                          <span className="text-[10px] bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 px-2 py-0.5 rounded-md font-semibold font-sans">ทั่วไป (Easy)</span>
                        )}
                        {q.difficulty === 'medium' && (
                          <span className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded-md font-semibold font-sans">กลาง (Medium)</span>
                        )}
                        {q.difficulty === 'hard' && (
                          <span className="text-[10px] bg-rose-500/10 text-rose-300 border border-rose-500/20 px-2 py-0.5 rounded-md font-semibold font-sans">ท้าทาย (Hard)</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="font-bold text-emerald-400 font-mono text-[10px]">+{q.xpEarned} XP</div>
                        <div className="text-[10px] text-amber-400 font-mono">+{q.goldEarned} Gold</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(q)}
                            className="p-1.5 text-white/40 hover:text-cyan-400 rounded-lg hover:bg-white/5 transition border border-transparent hover:border-white/5"
                            title="แก้ไขบันทึก"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => { onDeleteQuest(q.id); playSound('delete'); }}
                            className="p-1.5 text-white/40 hover:text-rose-450 rounded-lg hover:bg-white/5 transition border border-transparent hover:border-white/5"
                            title="ลบบันทึก"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* 4. Level Up Celebration Animation Overlay Panel */}
      <AnimatePresence>
        {showLevelUpVisual && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md select-none" id="level-up-modal-overlay">
            
            {/* Celebration elements */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-slate-900/90 text-white rounded-3xl p-8 border border-cyan-400/30 max-w-sm w-full text-center shadow-2xl relative overflow-hidden mx-4 backdrop-blur-xl"
              id="level-up-box"
            >
              {/* Confetti spark effect elements */}
              <div className="absolute inset-0 pointer-events-none opacity-40">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ 
                     x: [0, (Math.random() - 0.5) * 300], 
                      y: [0, (Math.random() - 0.5) * 300], 
                      scale: [1, 0] 
                    }}
                    transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 0.2 }}
                    className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full"
                    style={{ backgroundColor: ['#22d3ee', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6'][i % 5] }}
                  />
                ))}
              </div>

              {/* Big trophy star */}
              <motion.div 
                animate={{ scale: [1, 1.2, 1], rotate: [0, 15, -15, 0] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="w-20 h-20 bg-gradient-to-tr from-cyan-400 to-indigo-500 rounded-full flex items-center justify-center text-4xl shadow-lg mx-auto border-4 border-white mb-6 relative z-10"
              >
                ⭐
              </motion.div>

              <h2 className="text-3xl font-black font-sans text-cyan-300 tracking-wider">
                LEVEL UP!
              </h2>
              <p className="text-indigo-200 text-xs mt-1 uppercase font-mono font-bold tracking-widest">
                เลเวลขึ้นไปสู่อีกขีดขั้น!
              </p>

              <div className="flex items-center justify-center gap-4 my-6">
                <span className="text-xl font-bold font-mono text-slate-400">LV.{oldLevel}</span>
                <span className="text-2xl text-cyan-400">➡️</span>
                <span className="text-3xl font-black font-mono text-green-400 animate-bounce">LV.{newLevel}</span>
              </div>

              <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed mt-2 p-3 bg-white/5 rounded-xl border border-white/5 font-sans">
                "ขอร่วมอวยพรกับการเติบโตด้านสหกิจศึกษาของคุณ! รางวัลทองคำสะสมเพิ่มขึ้น และทักษะในภาพรวมแผ่กว้างตระหง่านยิ่งขึ้นลึกซึ้งขึ้น!"
              </p>

              <button
                type="button"
                onClick={() => { setShowLevelUpVisual(false); playSound('click'); }}
                className="w-full bg-gradient-to-tr from-cyan-400 to-teal-500 hover:from-cyan-500 hover:to-teal-650 text-slate-900 font-extrabold text-xs py-3 px-4 rounded-xl mt-6 shadow-md transition border border-white/10"
                id="btn-close-levelup-modal"
              >
                เดินทางทำภารกิจต่อไป 👍
              </button>
            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
