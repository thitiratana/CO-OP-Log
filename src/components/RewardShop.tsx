import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Coffee, 
  Sparkles, 
  Plus, 
  Trash2, 
  CheckCircle, 
  Award, 
  Cookie, 
  Heart, 
  Gift 
} from 'lucide-react';
import { RewardItem, ClaimedReward } from '../types';
import { playSound } from '../utils/sound';

interface RewardShopProps {
  gold: number;
  onDeductGold: (amount: number) => boolean;
  claimedRewards: ClaimedReward[];
  onClaimReward: (claimed: ClaimedReward) => void;
  onClearClaims: () => void;
}

const PRESET_REWARDS: RewardItem[] = [
  {
    id: 'potion-coffee',
    title: 'ชาเขียวสตาร์บัคส์ / ชานมไข่มุก (Elixir of Focus)',
    description: 'ปลอบประโลมจิตใจหลังลบสเปซบาร์ผิดช่อง และต่อสู้กับความง่วงนอนยามบ่าย',
    cost: 50,
    icon: 'Coffee',
    type: 'potion',
  },
  {
    id: 'snack-cheat',
    title: 'ขนมหวาน / โดนัทปลอบโยน (Donut of Stamina)',
    description: 'เพิ่มพลังงานน้ำตาลให้สมองหลังทำงานประชุมเครียดอย่างต่อเนื่อง 2 ชั่วโมง',
    cost: 80,
    icon: 'Cookie',
    type: 'custom',
  },
  {
    id: 'nap-time',
    title: 'แอบนอนกลางวัน 15 นาทีหลังจากกินข้าวเที่ยง (Power Nap Scroll)',
    description: 'เวทมนตร์ปิดตาฟื้นฟูจักระ ให้สมองประมวลผลว่องไวขึ้น 200%',
    cost: 150,
    icon: 'Heart',
    type: 'buff',
  },
  {
    id: 'cheat-shabu',
    title: 'สอยชาบูบุฟเฟต์สุดฟิกซ์วันศุกร์ (Legendary Shabu Feast)',
    description: 'ฉลองชัยชนะการทำงานหนักตลอดทั้งสัปดาห์ เพื่อเตรียมพร้อมสำหรับวันหยุด',
    cost: 400,
    icon: 'Award',
    type: 'custom',
  },
];

export default function RewardShop({
  gold,
  onDeductGold,
  claimedRewards,
  onClaimReward,
  onClearClaims
}: RewardShopProps) {
  const [customRewards, setCustomRewards] = useState<RewardItem[]>(() => {
    const saved = localStorage.getItem('coop_custom_rewards');
    return saved ? JSON.parse(saved) : [];
  });

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCost, setNewCost] = useState(100);
  const [isAdding, setIsAdding] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState<string | null>(null);

  // Save custom rewards to LocalStorage
  const saveCustomRewards = (items: RewardItem[]) => {
    setCustomRewards(items);
    localStorage.setItem('coop_custom_rewards', JSON.stringify(items));
  };

  const handleCreateCustomReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newItem: RewardItem = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || 'ให้ของรางวัลเล็กๆ น้อยๆ เพื่อเพิ่มขวัญกำลังใจในการทำงานถัดไป',
      cost: Math.max(10, newCost),
      icon: 'Gift',
      type: 'custom',
    };

    saveCustomRewards([...customRewards, newItem]);
    setNewTitle('');
    setNewDesc('');
    setNewCost(100);
    setIsAdding(false);
    playSound('complete');
  };

  const handleDeleteCustom = (id: string) => {
    saveCustomRewards(customRewards.filter(item => item.id !== id));
    playSound('delete');
  };

  const handleBuyItem = (item: RewardItem) => {
    if (gold < item.cost) {
      playSound('delete');
      alert(`คุณมีเหรียญทองไม่เพียงพอ! ต้องการอีก ${item.cost - gold} Gold (เคลียร์เควสเพิ่มเติมเพื่อรับทองเพิ่มเติม)`);
      return;
    }

    const success = onDeductGold(item.cost);
    if (success) {
      playSound('buy');
      const newClaim: ClaimedReward = {
        id: `claim-${Date.now()}`,
        rewardId: item.id,
        title: item.title,
        cost: item.cost,
        claimedAt: new Date().toISOString(),
      };
      onClaimReward(newClaim);
      setShowSuccessModal(item.title);
      setTimeout(() => {
        setShowSuccessModal(null);
      }, 3000);
    }
  };

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Coffee': return <Coffee className="w-5 h-5 text-amber-500" />;
      case 'Cookie': return <Cookie className="w-5 h-5 text-amber-600" />;
      case 'Heart': return <Heart className="w-5 h-5 text-rose-500" />;
      case 'Award': return <Award className="w-5 h-5 text-yellow-500" />;
      default: return <Gift className="w-5 h-5 text-indigo-500" />;
    }
  };

  const allItems = [...PRESET_REWARDS, ...customRewards];

  return (
    <div className="space-y-6" id="reward-shop-root">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-yellow-550/5 to-cyan-500/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 text-white shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in" id="shop-banner">
        <div>
          <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 font-extrabold px-3 py-1 rounded-full text-[10px] tracking-wider uppercase mb-1.5 inline-block">
            🎁 SELF-REWARD SYSTEM
          </span>
          <h2 className="text-2xl font-black font-sans leading-tight text-white">
            ร้านค้าโรงเตี๊ยมผู้กล้าสหกิจคาร์ (The Intern Tavern)
          </h2>
          <p className="text-slate-350 text-xs mt-1 max-w-xl leading-relaxed">
            สะสมเหรียญทองจากการจดบันทึกเขียนเควสรายวัน มาแลกเพื่อสะสางความเครียดหรือสร้างรางวัลส่วนตัวเพื่อให้ตนเองมีแรงบันดาลใจฝึกฝนทักษะอย่างต่อเนื่อง!
          </p>
        </div>
        <div className="bg-white/5 backdrop-blur-md rounded-2xl py-3 px-5 border border-white/10 flex items-center justify-center gap-3 shrink-0">
          <div className="w-10 h-10 bg-amber-400 rounded-full flex items-center justify-center text-slate-900 border border-amber-200 shadow-md">
            💰
          </div>
          <div>
            <div className="text-[10px] font-bold text-amber-400 uppercase">เหรียญทองของคุณ</div>
            <div className="text-xl font-bold font-mono tracking-tight text-white">{gold} <span className="text-xs">Gold</span></div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Purchase Items List */}
        <div className="lg:col-span-8 space-y-6" id="shop-items-section">
          <div className="flex items-center justify-between col-span-1 select-none">
            <h3 className="text-sm font-extrabold text-white tracking-wider uppercase flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4 text-cyan-400" /> รายการของรางวัลที่พร้อมจำหน่าย
            </h3>

            {!isAdding ? (
              <button
                type="button"
                onClick={() => { setIsAdding(true); playSound('click'); }}
                className="bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 hover:bg-cyan-500/20 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 transition"
                id="btn-trigger-add-reward"
              >
                <Plus className="w-3.5 h-3.5" /> สร้างรางวัลส่วนตัว
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { setIsAdding(false); playSound('click'); }}
                className="text-slate-400 hover:text-slate-300 text-xs font-semibold px-2"
                id="btn-cancel-add-reward"
              >
                ยกเลิก
              </button>
            )}
          </div>

          {/* Create Custom Reward Pop-In Form */}
          <AnimatePresence>
            {isAdding && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleCreateCustomReward}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 space-y-4 overflow-hidden shadow-2xl"
                id="form-add-reward"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-6 space-y-1">
                    <label className="text-[10px] font-bold text-slate-350 uppercase block">ชื่อรางวัลสิทธิพิเศษ</label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="เช่น ขอนอนตื่นสายวันเสาร์, ซื้อเกมบนพิกเซลสโตร์"
                      className="w-full bg-white/5 hover:bg-white/10 text-xs text-white placeholder-white/20 border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-2 outline-none transition"
                      required
                    />
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <label className="text-[10px] font-bold text-slate-350 uppercase block">ค่าเหรียญทองแลกซื้อ</label>
                    <input
                      type="number"
                      value={newCost}
                      onChange={(e) => setNewCost(parseInt(e.target.value) || 0)}
                      min="10"
                      className="w-full bg-white/5 hover:bg-white/10 text-xs text-white placeholder-white/20 border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-2 outline-none transition"
                      required
                    />
                  </div>
                  <div className="sm:col-span-3 flex items-end">
                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-500 hover:to-indigo-600 text-slate-900 font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1 transition shadow-lg border border-white/15"
                      id="btn-confirm-save-reward"
                    >
                      <Plus className="w-3.5 h-3.5" /> บันทึกรางวัล
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-350 uppercase block">รายละเอียดของรางวัลสั้นๆ</label>
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="เช่น เพื่อออมกำลังหลังจากโปรเจกต์งานผ่านไปอย่างสำเร็จเสร็จเด็ดขาด"
                    className="w-full bg-white/5 hover:bg-white/10 text-xs text-white placeholder-white/20 border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-2 outline-none transition"
                  />
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Reward Cards List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="shop-cards-grid">
            {allItems.map((item) => {
              const canAfford = gold >= item.cost;
              const isCustom = item.id.startsWith('custom-');
              
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -3 }}
                  className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-4 shadow-xl hover:shadow-2xl transition flex flex-col justify-between"
                  id={`reward-card-${item.id}`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <div className="w-10 h-10 rounded-xl bg-cyan-400/10 text-cyan-400 border border-cyan-400/15 flex items-center justify-center shrink-0">
                        {getIconComponent(item.icon)}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-cyan-300 text-xs font-black flex items-center gap-0.5 font-mono px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/15 rounded-lg">
                          🪙 {item.cost}
                        </span>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCustom(item.id)}
                            className="p-1 text-slate-400 hover:text-rose-400 rounded-lg transition"
                            title="ลบของรางวัลคัสตอมนี้"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-3">
                      <h4 className="text-sm font-extrabold text-white font-sans line-clamp-1">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-slate-350 mt-1 leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => handleBuyItem(item)}
                      className={`w-full py-2.5 px-3 rounded-xl font-extrabold text-xs transition flex items-center justify-center gap-1.5 ${
                        canAfford
                          ? 'bg-amber-400 hover:bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/15 border border-white/5'
                          : 'bg-white/5 cursor-not-allowed text-slate-450 border border-white/5'
                      }`}
                      id={`buy-btn-${item.id}`}
                    >
                      <Sparkles className="w-3.5 h-3.5" /> {canAfford ? 'แลกซื้อเลย (Claim Reward)' : `ต้องการอีก ${item.cost - gold} Gold`}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Claimed Store Logs Side */}
        <div className="lg:col-span-4" id="used-rewards-section">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 space-y-4 h-full flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-3">
                <h3 className="text-xs font-bold text-white tracking-wider uppercase flex items-center gap-1.5">
                  <ClaimedIconComponent /> ประวัติการแลกแต้ม ({claimedRewards.length})
                </h3>
                {claimedRewards.length > 0 && (
                  <button
                    type="button"
                    onClick={() => { onClearClaims(); playSound('delete'); }}
                    className="text-[10px] text-slate-400 hover:text-rose-400 transition font-bold"
                    id="btn-clear-claims"
                  >
                    ล้างประวัติ
                  </button>
                )}
              </div>

              {claimedRewards.length === 0 ? (
                <div className="text-center py-10 px-4 text-slate-450 flex flex-col items-center justify-center space-y-2">
                  <Gift className="w-8 h-8 text-white/15 animate-pulse" />
                  <p className="text-xs font-medium text-slate-350">ยังไม่มีรายการแลกของรางวัลในเซสชันนี้</p>
                  <p className="text-[10px] font-sans">เมื่อสะสมเหรียญทองและกดเคลียร์ของรางวัล รายชื่อจะปรากฏขึ้นที่นี่เพื่อเป็นแรงบันดาลใจ</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1" id="claims-scroll-container">
                  {claimedRewards.map((claim) => (
                    <motion.div
                      initial={{ opacity: 0, x: 5 }}
                      animate={{ opacity: 1, x: 0 }}
                      key={claim.id}
                      className="bg-white/5 border border-white/10 rounded-xl p-3 shadow-md flex justify-between items-center gap-2"
                    >
                      <div>
                        <div className="text-xs font-bold text-white font-sans line-clamp-1">
                          {claim.title}
                        </div>
                        <div className="text-[9px] text-slate-450 mt-0.5">
                          {new Date(claim.claimedAt).toLocaleString('th-TH', { 
                            month: 'short', 
                            day: 'numeric', 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-white/10 text-cyan-300 px-2 py-0.5 rounded-md shrink-0 border border-white/5">
                        -{claim.cost} G
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/5 text-[11px] text-slate-400 text-center leading-relaxed">
              💡 การมอบของรางวัลให้ตนเองเป็นระยะ จะช่วยกระตุ้นพัฒนาการและลดภาวะ Burnout ของการทำงานได้อย่างมีประสิทธิภาพสูงสุดสำหรับการเริ่มทดลองชีวิตฝึกงาน!
            </div>
          </div>
        </div>

      </div>

      {/* Buying Success feedback Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-6 right-6 bg-slate-900/95 backdrop-blur-xl text-white rounded-2xl py-3 px-5 shadow-2xl border border-amber-400/30 flex items-center gap-3 z-50"
            id="purchase-success-notification"
          >
            <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-slate-900 text-base animate-bounce">
              🎉
            </div>
            <div>
              <div className="text-[9px] font-bold text-amber-450 uppercase tracking-wide">ซื้อสินค้าสำเร็จ!</div>
              <div className="text-xs font-bold font-sans text-white">{showSuccessModal}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

function ClaimedIconComponent() {
  return <CheckCircle className="w-4 h-4 text-emerald-500" />;
}
