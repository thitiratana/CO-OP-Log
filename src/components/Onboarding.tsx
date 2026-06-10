import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Laptop, 
  Palette, 
  Sparkles, 
  Volume2, 
  ShieldAlert, 
  Users, 
  GraduationCap, 
  Clock, 
  Building2, 
  User as UserIcon, 
  Briefcase 
} from 'lucide-react';
import { StudentProfile } from '../types';
import { playSound } from '../utils/sound';

interface OnboardingProps {
  onComplete: (profile: StudentProfile) => void;
}

interface AvatarClass {
  id: string;
  name: string;
  jpTh: string; // Funny Job Title in Thai
  icon: React.ComponentType<any>;
  description: string;
  baseStats: {
    intellect: number;
    creativity: number;
    speech: number;
    focus: number;
  };
  color: string;
  borderClass: string;
  bgClass: string;
}

const AVATARS: AvatarClass[] = [
  {
    id: 'coder',
    name: 'Codex Knight (อัศวินคีย์บอร์ดเรืองแสง)',
    jpTh: 'นักรบสายเทค เคลียร์โค้ดด้วยดาบแห่งเหตุผล',
    icon: Laptop,
    description: 'โปรดปรานความท้าทายทางเทคนิค การเขียนโปรแกรม และการดีบั๊กข้ามคืนจนระบบทำงานได้สำเร็จราบรื่น',
    baseStats: { intellect: 90, creativity: 55, speech: 40, focus: 85 },
    color: 'from-blue-500 to-cyan-500',
    borderClass: 'border-blue-500/30',
    bgClass: 'bg-blue-500/5',
  },
  {
    id: 'designer',
    name: 'Design Ranger (หน่วยล่าความงามแห่งพิกเซล)',
    jpTh: 'จอมเวทย์สายตาเทพเจ้า จัดแต่งรูปทรงและสีสัน',
    icon: Palette,
    description: 'หลงใหลในความสมดุล การออกแบบ หน้าตาผู้ใช้ (UI/UX) และชื่นชอบการพรีเซนต์งานให้ดูสวยงามสะกดใจ',
    baseStats: { intellect: 50, creativity: 95, speech: 65, focus: 60 },
    color: 'from-pink-500 to-rose-500',
    borderClass: 'border-pink-500/30',
    bgClass: 'bg-pink-500/5',
  },
  {
    id: 'communicator',
    name: 'Social Bard (นักกวีสื่อสารเจรจาพละกำลังสูง)',
    jpTh: 'สายสนับสนุนหลักผู้เชื่อมใจพี่เลี้ยงและทีมงาน',
    icon: Users,
    description: 'มีทักษะระดับเทพในการติดต่อประสานงาน เข้าประชุม ซักถามแก้ไข และนำเสนอผลงานได้อย่างน่าเลื่อมใส',
    baseStats: { intellect: 60, creativity: 70, speech: 95, focus: 45 },
    color: 'from-emerald-500 to-teal-500',
    borderClass: 'border-emerald-500/30',
    bgClass: 'bg-emerald-500/5',
  },
  {
    id: 'analyst',
    name: 'Bug Hunter Rogue (ผู้ปัดเป่าแมลงปริศนา)',
    jpTh: 'นักฆ่าบั๊กและวิเคราะห์สถิติ หาคำตอบแบบเงียบงัน',
    icon: ShieldAlert,
    description: 'สายวิเคราะห์และคิดค้น จับผิดข้อผิดพลาด วิเคราะห์พฤติกรรม หาโซลูชันแก้ไขหน้างานได้อย่างว่องไว',
    baseStats: { intellect: 80, creativity: 50, speech: 55, focus: 85 },
    color: 'from-amber-500 to-orange-500',
    borderClass: 'border-amber-500/30',
    bgClass: 'bg-amber-500/5',
  },
  {
    id: 'scholar',
    name: 'Curiosity Alchemist (นักเล่นแร่แปรธาตุใฝ่รู้)',
    jpTh: 'นักวิจัยหม้อต้มคลังความรู้ อัปเกรดทักษะไม่หยุดหย่อน',
    icon: GraduationCap,
    description: 'โดดเด่นในด้านค้นคว้าหาความรู้ใหม่ๆ การขุดวิธีอ่านคู่มือ หาคำตอบในสิ่งที่ไม่เคยทําได้เร็วที่สุดในทีม',
    baseStats: { intellect: 85, creativity: 65, speech: 50, focus: 75 },
    color: 'from-purple-500 to-indigo-500',
    borderClass: 'border-purple-500/30',
    bgClass: 'bg-purple-500/5',
  },
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [studentName, setStudentName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [position, setPosition] = useState('');
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    const defaultEnd = new Date();
    defaultEnd.setMonth(defaultEnd.getMonth() + 4); // Standard 4 months co-op
    return defaultEnd.toISOString().split('T')[0];
  });
  const [selectedAvatar, setSelectedAvatar] = useState('coder');
  const [error, setError] = useState('');

  const activeAvatar = AVATARS.find(a => a.id === selectedAvatar) || AVATARS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      setError('กรุณากรอกชื่อ-นามสกุล ของนักศึกษา');
      return;
    }
    if (!companyName.trim()) {
      setError('กรุณากรอกชื่อบริษัทหรือหน่วยงานที่เข้าฝึกงาน');
      return;
    }
    if (!position.trim()) {
      setError('กรุณากรอกตำแหน่งงานฝึกสอนของคุณ');
      return;
    }
    if (!startDate || !endDate) {
      setError('กรุณาระบุเริ่ม-สิ้นสุดเวลาฝึกงาน');
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      setError('วันที่เริ่มต้นฝึกงานต้องมาก่อนวันสิ้นสุด');
      return;
    }

    playSound('levelUp');
    
    // Save state
    const newProfile: StudentProfile = {
      studentName: studentName.trim(),
      companyName: companyName.trim(),
      position: position.trim(),
      startDate,
      endDate,
      level: 1,
      xp: 0,
      gold: 150, // Starting Gold bonus!
      avatarId: selectedAvatar,
      hasSetup: true
    };
    
    onComplete(newProfile);
  };

  const handleAvatarSelect = (id: string) => {
    setSelectedAvatar(id);
    playSound('click');
  };

  return (
    <div className="min-h-screen py-10 px-4 flex items-center justify-center bg-gradient-to-br from-[#1a1c2c] via-[#4a192c] to-[#121420] text-slate-100 relative overflow-hidden" id="onboarding-root">
      {/* Decorative RPG Ambient grids */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-4xl bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.3)] overflow-hidden relative z-10"
        id="onboarding-card"
      >
        <div className="grid grid-cols-1 md:grid-cols-12">
          
          {/* Form Side */}
          <div className="md:col-span-7 p-8 md:p-10 border-r border-white/5" id="onboarding-form-side">
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Character Bios & Onboarding
              </span>
            </div>
            
            <h1 className="text-3xl font-extrabold text-white tracking-tight font-sans">
              สร้างตัวละครสหกิจศึกษา
            </h1>
            <p className="text-slate-300 mt-2 text-sm leading-relaxed mb-8">
              ลงทะเบียนข้อมูลการเขียนไดอารี่ และเลือกอาชีพ/ความถนัดจำลองในระยะเวลาฝึกงาน เพื่อเปิดภารกิจรายวันและสะสมสกิลรูเล็ตไปยื่นรายงานส่งคณะ!
            </p>
 
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Student Name */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 block flex items-center gap-1.5 uppercase tracking-wide">
                  <UserIcon className="w-3.5 h-3.5 text-cyan-400" /> ชื่อ-นามสกุล นักศึกษา
                </label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={studentName}
                    onChange={(e) => { setStudentName(e.target.value); setError(''); }}
                    placeholder="เช่น ศิริชัย รักโค้ดดิ้ง"
                    className="w-full bg-white/5 hover:bg-white/10 focus:bg-white/10 text-sm text-white placeholder-white/30 border border-white/10 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/10 rounded-xl px-4 py-3 outline-none transition"
                    id="input-student-name"
                  />
                </div>
              </div>
 
              {/* Company & Position Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 block flex items-center gap-1.5 uppercase tracking-wide">
                    <Building2 className="w-3.5 h-3.5 text-cyan-400" /> ชื่อสถานที่ฝึกงาน
                  </label>
                  <input 
                    type="text" 
                    value={companyName}
                    onChange={(e) => { setCompanyName(e.target.value); setError(''); }}
                    placeholder="เช่น Google Cloud Thailand"
                    className="w-full bg-white/5 hover:bg-white/10 focus:bg-white/10 text-sm text-white placeholder-white/30 border border-white/10 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/10 rounded-xl px-4 py-3 outline-none transition"
                    id="input-company-name"
                  />
                </div>
 
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 block flex items-center gap-1.5 uppercase tracking-wide">
                    <Briefcase className="w-3.5 h-3.5 text-cyan-400" /> ตำแหน่งงาน
                  </label>
                  <input 
                    type="text" 
                    value={position}
                    onChange={(e) => { setPosition(e.target.value); setError(''); }}
                    placeholder="เช่น Frontend Developer Intern"
                    className="w-full bg-white/5 hover:bg-white/10 focus:bg-white/10 text-sm text-white placeholder-white/30 border border-white/10 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/10 rounded-xl px-4 py-3 outline-none transition"
                    id="input-position"
                  />
                </div>
              </div>
 
              {/* Dates Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 block flex items-center gap-1.5 uppercase tracking-wide">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" /> วันที่เริ่มฝึกงาน
                  </label>
                  <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => { setStartDate(e.target.value); setError(''); }}
                    className="w-full bg-white/5 hover:bg-white/10 focus:bg-white/10 text-sm text-white border border-white/10 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/10 rounded-xl px-4 py-3 outline-none transition"
                    id="input-start-date"
                  />
                </div>
 
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 block flex items-center gap-1.5 uppercase tracking-wide">
                    <Clock className="w-3.5 h-3.5 text-rose-400" /> วันที่เรียนเสร็จ/สิ้นสุดสหกิจ
                  </label>
                  <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => { setEndDate(e.target.value); setError(''); }}
                    className="w-full bg-white/5 hover:bg-white/10 focus:bg-white/10 text-sm text-white border border-white/10 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/10 rounded-xl px-4 py-3 outline-none transition"
                    id="input-end-date"
                  />
                </div>
              </div>
 
              {/* Error Box */}
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-rose-500/15 border-l-4 border-rose-500 text-rose-200 text-xs p-3.5 rounded-lg font-medium border-y border-r border-rose-500/10"
                  id="onboarding-error"
                >
                  {error}
                </motion.div>
              )}
 
              {/* Avatar Picker List */}
              <div className="pt-2">
                <span className="text-xs font-extrabold text-slate-300 block uppercase tracking-wide mb-3">
                  เลือกพิกเซลตัวละครอาชีพหลัก (Career Base Class)
                </span>
                <div className="grid grid-cols-5 gap-2.5" id="avatar-picker">
                  {AVATARS.map((avatar) => {
                    const IconComponent = avatar.icon;
                    const isSelected = selectedAvatar === avatar.id;
                    return (
                      <button
                        key={avatar.id}
                        type="button"
                        onClick={() => handleAvatarSelect(avatar.id)}
                        className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all relative ${
                          isSelected 
                            ? 'bg-cyan-500/10 border-cyan-450 shadow-lg ring-2 ring-cyan-400/20' 
                            : 'bg-white/5 hover:bg-white/10 hover:border-white/20 border-white/10 text-white/80'
                        }`}
                        id={`avatar-btn-${avatar.id}`}
                      >
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${avatar.color} text-white flex items-center justify-center shadow-md`}>
                           <IconComponent className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] text-slate-300 font-bold mt-2 truncate w-full text-center">
                          {avatar.name.split(' ')[0]}
                        </span>
                        
                        {isSelected && (
                          <span className="absolute -top-1 -right-1 bg-cyan-400 text-slate-900 p-0.5 rounded-full ring-2 ring-white/20">
                            <Sparkles className="w-2 h-2" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
 
              {/* Submit Button */}
              <div className="pt-5" id="btn-submit-container">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 text-white font-black py-3.5 px-6 rounded-2xl shadow-xl shadow-cyan-500/10 hover:from-cyan-500 hover:to-indigo-600 hover:shadow-cyan-500/20 transition text-sm flex items-center justify-center gap-2 border border-white/10"
                  id="btn-start-quest"
                >
                  <Sparkles className="w-4 h-4 animate-spin-slow animate-pulse" /> เริ่มต้นการผจญภัยสหกิจ (Start Adventure)
                </motion.button>
              </div>
            </form>
          </div>
 
          {/* RPG Card Preview Side */}
          <div className="md:col-span-5 bg-black/20 text-slate-100 p-8 flex flex-col justify-between relative" id="onboarding-preview-side">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-cyan-400/10 to-transparent pointer-events-none rounded-bl-full" />
            
            <div>
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                <span className="font-mono text-xs text-cyan-400 font-bold tracking-widest">
                  CHARACTER CARD PREVIEW
                </span>
                <span className="flex items-center gap-1.5 px-2 py-0.5 bg-white/5 rounded-lg text-[10px] font-mono text-slate-400 border border-white/10">
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> Sound Active
                </span>
              </div>
 
              {/* Character Visual Slate */}
              <div className={`p-6 rounded-2xl border ${activeAvatar.borderClass} ${activeAvatar.bgClass} flex flex-col items-center text-center backdrop-blur-md`} id="char-slate-preview">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-tr ${activeAvatar.color} text-white flex items-center justify-center shadow-lg relative`}>
                  <activeAvatar.icon className="w-8 h-8" />
                  <span className="absolute -bottom-1 -right-1 bg-yellow-400 text-slate-950 font-bold px-1.5 py-0.5 text-[9px] rounded-md shadow-sm border border-slate-900">
                    LV.1
                  </span>
                </div>
 
                <div className="mt-4">
                  <h3 className="text-lg font-extrabold font-sans text-white text-center">
                    {studentName.trim() || 'นิรนามผู้พากเพียร'}
                  </h3>
                  <p className="text-xs text-cyan-400 font-bold mt-1">
                    {activeAvatar.name}
                  </p>
                  <p className="text-[11px] text-slate-300 font-medium italic mt-2 max-w-xs mx-auto leading-relaxed">
                    "{activeAvatar.description}"
                  </p>
                </div>
              </div>
 
              {/* Stats Bar */}
              <div className="mt-8 space-y-3" id="char-stats-preview">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-white/5 pb-1.5">
                  ความถนัดของคลาส (Character Specs)
                </h4>
                
                {/* Stats list */}
                <div className="space-y-2.5 pt-1">
                  <div>
                    <div className="flex justify-between items-center text-[10px] font-semibold text-slate-350 mb-1">
                      <span>วิชาการและเครื่องมือไอที (Intellect)</span>
                      <span className="text-cyan-400">{activeAvatar.baseStats.intellect}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <motion.div 
                        animate={{ width: `${activeAvatar.baseStats.intellect}%` }}
                        transition={{ type: "spring", stiffness: 80 }}
                        className="h-full bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.5)]" 
                      />
                    </div>
                  </div>
 
                  <div>
                    <div className="flex justify-between items-center text-[10px] font-semibold text-slate-350 mb-1">
                      <span>ความคิดสร้างสรรค์ & ดีไซน์ (Creativity)</span>
                      <span className="text-pink-400">{activeAvatar.baseStats.creativity}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <motion.div 
                        animate={{ width: `${activeAvatar.baseStats.creativity}%` }}
                        transition={{ type: "spring", stiffness: 80 }}
                        className="h-full bg-pink-400 rounded-full shadow-[0_0_8px_rgba(244,114,182,0.5)]" 
                      />
                    </div>
                  </div>
 
                  <div>
                    <div className="flex justify-between items-center text-[10px] font-semibold text-slate-350 mb-1">
                      <span>สุนทรพจน์ & สื่อสารเจรจา (Speech)</span>
                      <span className="text-emerald-400">{activeAvatar.baseStats.speech}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <motion.div 
                        animate={{ width: `${activeAvatar.baseStats.speech}%` }}
                        transition={{ type: "spring", stiffness: 80 }}
                        className="h-full bg-emerald-400 rounded-full shadow-[0_0_8px_rgba(52,211,153,0.5)]" 
                      />
                    </div>
                  </div>
 
                  <div>
                    <div className="flex justify-between items-center text-[10px] font-semibold text-slate-350 mb-1">
                      <span>ความจดจ่อและการแก้ไขหน้างาน (Focus)</span>
                      <span className="text-yellow-400">{activeAvatar.baseStats.focus}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <motion.div 
                        animate={{ width: `${activeAvatar.baseStats.focus}%` }}
                        transition={{ type: "spring", stiffness: 80 }}
                        className="h-full bg-yellow-400 rounded-full shadow-[0_0_8px_rgba(250,204,21,0.5)]" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
 
            {/* Bottom Note */}
            <div className="mt-8 pt-4 border-t border-white/5 text-[11px] text-slate-400 leading-relaxed font-sans" id="onboarding-footer-preview">
              <p>📍 ข้อมูลของคุณ ถูกบันทึกอย่างปลอดภัยในบราวเซอร์ เครื่องถิ่นอาศัย (LocalStorage)</p>
              <p className="mt-1 text-cyan-300">💼 แนะนำตำแหน่ง: {position || 'กรอกด้านซ้ายเพื่อให้แสดงที่นี่'}</p>
            </div>
 
          </div>
        </div>
      </motion.div>
    </div>
  );
}

