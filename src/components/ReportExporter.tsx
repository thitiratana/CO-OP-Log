import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Printer, 
  Copy, 
  Download, 
  CheckCircle, 
  Calendar, 
  Building, 
  User, 
  Briefcase 
} from 'lucide-react';
import { DailyQuest, StudentProfile, SKILLS_LIST } from '../types';
import { playSound } from '../utils/sound';

interface ReportExporterProps {
  profile: StudentProfile;
  quests: DailyQuest[];
}

interface WeeklyGroup {
  weekNumber: number;
  startDateStr: string;
  endDateStr: string;
  quests: DailyQuest[];
}

export default function ReportExporter({ profile, quests }: ReportExporterProps) {
  const [copied, setCopied] = useState(false);

  // Group Quests by Week relative to start date
  const weeklyQuests = useMemo(() => {
    if (!profile.startDate || quests.length === 0) return [];
    
    const startMs = new Date(profile.startDate).getTime();
    const oneDayMs = 24 * 60 * 60 * 1000;
    const oneWeekMs = 7 * oneDayMs;

    // Sort quests chronologically first
    const sortedQuests = [...quests].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const groupsMap: { [key: number]: DailyQuest[] } = {};

    sortedQuests.forEach(q => {
      const questMs = new Date(q.date).getTime();
      const diffMs = questMs - startMs;
      
      let weekIndex = 1;
      if (diffMs > 0) {
        weekIndex = Math.floor(diffMs / oneWeekMs) + 1;
      } else if (diffMs < 0) {
        // Quest logged before standard start date, place in Week 1
        weekIndex = 1;
      }
      
      if (!groupsMap[weekIndex]) {
        groupsMap[weekIndex] = [];
      }
      groupsMap[weekIndex].push(q);
    });

    const weeks: WeeklyGroup[] = [];
    Object.keys(groupsMap).forEach(k => {
      const weekNum = parseInt(k);
      const weekStart = new Date(startMs + (weekNum - 1) * oneWeekMs);
      const weekEnd = new Date(startMs + weekNum * oneWeekMs - oneDayMs);

      weeks.push({
        weekNumber: weekNum,
        startDateStr: weekStart.toISOString().split('T')[0],
        endDateStr: weekEnd.toISOString().split('T')[0],
        quests: groupsMap[weekNum]
      });
    });

    // Sort weeks ascendency
    return weeks.sort((a, b) => a.weekNumber - b.weekNumber);
  }, [profile.startDate, quests]);

  // Generate plain text report string
  const generatePlainTextReport = () => {
    let text = `==================================================\n`;
    text += `รายงานการปฏิบัติงานสหกิจศึกษา (Cooperative Education Diary Report)\n`;
    text += `==================================================\n\n`;
    text += `ข้อมูลนักศึกษา:\n`;
    text += `- ชื่อนักศึกษา: ${profile.studentName}\n`;
    text += `- สถานที่ฝึกงาน: ${profile.companyName}\n`;
    text += `- ตำแหน่งหน้าที่: ${profile.position}\n`;
    text += `- ระยะเวลาสหกิจ: ${profile.startDate} ถึง ${profile.endDate}\n`;
    text += `- เลเวลสะสมในระบบ: Level ${profile.level}\n\n`;
    text += `--------------------------------------------------\n`;
    text += `บันทึกงานรายสัปดาห์ (Weekly Quest Summary):\n`;
    text += `--------------------------------------------------\n\n`;

    if (weeklyQuests.length === 0) {
      text += `(ไม่มีบันทึกข้อมูลการปฏิบัติภารกิจในระบบ)\n`;
    } else {
      weeklyQuests.forEach(group => {
        text += `[สัปดาห์ที่ ${group.weekNumber}] ช่วงวันที่ ${group.startDateStr} ถึง ${group.endDateStr}\n`;
        text += `--------------------------------------------------\n`;
        group.quests.forEach((q, i) => {
          const cat = SKILLS_LIST.find(s => s.id === q.category);
          text += `${i + 1}. วันที่: ${q.date}\n`;
          text += `   - ชื่องาน/ภารกิจ: ${q.title}\n`;
          if (q.description) {
            text += `   - รายละเอียด: ${q.description}\n`;
          }
          text += `   - หมวดหมู่สกิล: ${cat ? cat.nameTh : q.category}\n\n`;
        });
        text += `\n`;
      });
    }
    return text;
  };

  // Copy report to clipboard
  const handleCopyReport = () => {
    const text = generatePlainTextReport();
    navigator.clipboard.writeText(text);
    playSound('complete');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Download raw TXT file
  const handleDownloadTxt = () => {
    const text = generatePlainTextReport();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `co_op_report_${profile.studentName.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    playSound('buy');
  };

  // Trigger print view
  const handlePrint = () => {
    playSound('click');
    window.print();
  };

  return (
    <div className="space-y-6" id="report-exporter-root">
      
      {/* Exporter Controls banner */}
      <div className="bg-gradient-to-r from-cyan-500/10 via-indigo-500/5 to-purple-500/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 text-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-2xl select-none animate-fade-in" id="exporter-actions-header">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-cyan-400 font-bold block mb-1 uppercase bg-cyan-400/10 border border-cyan-400/20 px-2 py-0.5 rounded-md w-fit">
            ACADEMIC REPORT CO-OP EXPORTER
          </span>
          <h2 className="text-xl font-extrabold text-white font-sans leading-tight">
            ระบบจัดทำเล่มรายงานสรุปสหกิจศึกษา
          </h2>
          <p className="text-xs text-slate-350 mt-1 max-w-xl leading-relaxed">
            แปลงข้อมูลภารกิจย้อนหลัง จัดกลุ่มแยกรายละเอียดรายสัปดาห์โดยอัตโนมัติ เพื่อนำไปพิมพ์ (Print to PDF) หรือก๊อปปี้ไปวางในรายงานฝึกงานระบบมหาวิทยาลัยได้อย่างรวดเร็ว!
          </p>
        </div>

        {quests.length > 0 && (
          <div className="flex flex-wrap gap-2.5 shrink-0" id="exporter-action-buttons">
            {/* Copy button */}
            <button
              type="button"
              onClick={handleCopyReport}
              className="bg-white/5 hover:bg-white/10 active:scale-95 text-xs text-white font-bold py-2.5 px-3.5 rounded-xl border border-white/10 flex items-center gap-2 transition cursor-pointer"
              id="btn-copy-report"
            >
              {copied ? (
                <>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> คัดลอกแล้ว!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-cyan-300" /> คัดลอกข้อความ
                </>
              )}
            </button>

            {/* Plain Text download */}
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="bg-white/5 hover:bg-white/10 active:scale-95 text-xs text-slate-200 font-bold py-2.5 px-3.5 rounded-xl border border-white/10 flex items-center gap-2 transition cursor-pointer"
              id="btn-download-txt-report"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" /> ดาวน์โหลด .TXT
            </button>

            {/* Print button */}
            <button
              type="button"
              onClick={handlePrint}
              className="bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-500 hover:to-indigo-600 active:scale-95 text-xs text-slate-950 font-black py-2.5 px-4 rounded-xl shadow-lg shadow-cyan-400/10 flex items-center gap-2 transition cursor-pointer border border-white/10"
              id="btn-print-report"
            >
              <Printer className="w-3.5 h-3.5" /> สั่งพิมพ์ / บันทึก PDF
            </button>
          </div>
        )}
      </div>

      {quests.length === 0 ? (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-3 shadow-2xl">
          <FileText className="w-12 h-12 text-white/20 animate-pulse" />
          <h3 className="text-sm font-bold text-white">ไม่มีบันทึกข้อมูลเพื่อนำออกรายงาน</h3>
          <p className="text-xs text-slate-350 max-w-sm mx-auto">
            กรุณาเข้าสู่ระบบแดชบอร์ดหลักเพื่อส่งบันทึกงานประจำวัน (Daily Quest) ของคุณ เมื่อคุณทำสำเร็จอย่างน้อยหนึ่งรายการรายงานวิจัยจะเผยแพร่ออกมาที่นี่
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          
          {/* Quick specs side column */}
          <div className="xl:col-span-1 space-y-4 print:hidden" id="report-summary-meta">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 space-y-4 shadow-xl">
              <h4 className="text-xs font-bold text-white border-b border-white/5 pb-2 uppercase tracking-wider">
                สถิติรายงานโดยรวม
              </h4>
              
              <div className="space-y-3 pt-1">
                <div>
                  <div className="text-[10px] text-slate-350 uppercase font-mono">จำนวนภารกิจสำเร็จเกลี้ยง</div>
                  <div className="text-lg font-black text-white">{quests.length} เควส</div>
                </div>

                <div>
                  <div className="text-[10px] text-slate-350 uppercase font-mono">สรุปรายสัปดาห์</div>
                  <div className="text-lg font-black text-cyan-300">{weeklyQuests.length} สัปดาห์การฝึก</div>
                </div>

                <div>
                  <div className="text-[10px] text-slate-350 uppercase font-mono">วันที่เริ่มฝึกปฏิบัติ</div>
                  <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5 mt-1">
                    <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                    {new Date(profile.startDate).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-cyan-500/5 border border-cyan-500/10 rounded-2xl p-4 text-[11px] text-cyan-300 leading-relaxed font-sans shadow-2xs">
              <span className="font-bold block mb-1">💡 เคล็ดลับการสั่งพิมพ์พิมพ์ (Print To PDF)</span>
              สามารถเลือก <strong className="font-bold text-white">"บันทึกเป็น PDF (Save as PDF)"</strong> ในหน้าต่างเครื่องพิมพ์ของเบราว์เซอร์เพื่อบันทึกไฟล์รายงานสะสมเข้าตัวเครื่องคอมพิวเตอร์ของคุณ โดยระบบเขียนสไตล์ชีตซ่อนเป้าหมายและแถบเมนูที่ไม่จำเป็นออกไว้แล้วเพื่อความสวยงามทางวิชาการ
            </div>
          </div>

          {/* Paper Document Preview Frame (Strict Academic Style formatted beautifully) */}
          <div className="xl:col-span-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl text-white print:bg-white print:text-black print:shadow-none print:border-none print:p-0 print:rounded-none" id="printable-area">
            
            {/* Real University/Corporate Logo placeholder block */}
            <div className="flex flex-col items-center text-center border-b-2 border-double border-white/10 print:border-slate-300 pb-5 mb-6" id="academic-header">
              <div className="w-14 h-14 bg-cyan-550/15 border border-cyan-400/35 rounded-2xl flex items-center justify-center text-cyan-300 font-extrabold text-sm mb-3 shadow-inner print:bg-slate-100 print:text-slate-800 print:border-slate-400">
                CO-OP
              </div>
              <h2 className="text-lg font-extrabold text-white print:text-slate-900 font-sans tracking-wide">
                บันทึกการปฏิบัติสหกิจศึกษาประจำวัน (Cooperative Education Daily Journal)
              </h2>
              <p className="text-xs text-slate-350 print:text-slate-600 font-medium">
                รายงานสรุปปฏิบัติงานเพื่อประกอบการประเมินวิชาสหกิจศึกษา
              </p>
            </div>

            {/* Student metadata on sheet */}
            <div className="bg-white/5 border border-white/5 print:bg-slate-50 print:border-slate-200 rounded-xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs text-slate-300 print:text-slate-700 font-sans" id="academic-meta">
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-cyan-455 shrink-0 print:text-slate-400" />
                <span><strong className="text-white print:text-slate-900">ชื่อนักศึกษา:</strong> {profile.studentName}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Building className="w-4 h-4 text-cyan-455 shrink-0 print:text-slate-400" />
                <span><strong className="text-white print:text-slate-900">สถานที่ปฏิบัติการ:</strong> {profile.companyName}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-4 h-4 text-cyan-455 shrink-0 print:text-slate-400" />
                <span><strong className="text-white print:text-slate-900">ตำแหน่งฝึกงาน:</strong> {profile.position}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-cyan-455 shrink-0 print:text-slate-400" />
                <span><strong className="text-white print:text-slate-900">ช่วงระยะเวลา:</strong> {profile.startDate} ถึง {profile.endDate}</span>
              </div>
            </div>

            {/* Week List for Paper Printing */}
            <div className="space-y-8" id="report-weekly-records">
              {weeklyQuests.map((group) => (
                <div key={group.weekNumber} className="border-b border-dashed border-white/10 print:border-slate-200 pb-6 last:border-none last:pb-0 page-break-inside-avoid">
                  {/* Week title */}
                  <div className="flex items-center justify-between bg-white/5 print:bg-slate-100 px-3.5 py-2 rounded-xl mb-4">
                    <span className="font-extrabold text-white print:text-slate-800 text-xs font-sans">
                      สัปดาห์ที่ {group.weekNumber} ( {new Date(group.startDateStr).toLocaleDateString('th-TH', { month: 'short', day: 'numeric' })} – {new Date(group.endDateStr).toLocaleDateString('th-TH', { month: 'short', day: 'numeric', year: 'numeric' })} )
                    </span>
                    <span className="text-[10px] text-slate-350 print:text-slate-500 font-mono">
                      จำนวน {group.quests.length} รายการภารกิจ
                    </span>
                  </div>

                  {/* Quests locked inside this week */}
                  <div className="space-y-4">
                    {group.quests.map((q, idx) => {
                      const skillObj = SKILLS_LIST.find(s => s.id === q.category);
                      
                      return (
                        <div key={q.id} className="text-xs text-slate-300 print:text-slate-800 font-sans pl-1" id={`preview-quest-row-${q.id}`}>
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-1 mb-1 items-baseline">
                            
                            <div className="sm:col-span-3 font-mono text-[11px] text-slate-400 print:text-slate-500">
                              [{idx + 1}] วันที่ {q.date}
                            </div>
                            
                            <div className="sm:col-span-6 font-bold text-white print:text-slate-950 font-sans">
                              {q.title}
                            </div>

                            <div className="sm:col-span-3 text-right text-[10px] text-cyan-300 print:text-indigo-600 font-bold">
                              {skillObj ? `${skillObj.nameTh}` : q.category}
                            </div>
                          </div>

                          {q.description && (
                            <div className="pl-4 sm:pl-[25%] text-slate-350 print:text-slate-650 text-[11px] leading-relaxed relative">
                              <span className="absolute left-1 top-0 text-slate-550 print:text-slate-300">•</span>
                              {q.description}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* University Sign-off block at bottom */}
            <div className="mt-12 pt-8 border-t border-white/10 print:border-slate-300 grid grid-cols-2 gap-4 text-[11px] text-slate-350 print:text-slate-500 font-sans text-center" id="academic-sign-off">
              <div>
                <div className="h-10 border-b border-white/10 print:border-slate-300 w-48 mx-auto mb-2" />
                <div>ลงชื่อ ..............................................................</div>
                <div className="mt-1 font-bold text-white print:text-slate-900">( {profile.studentName} )</div>
                <div className="text-[10px] mt-0.5">นักศึกษาผู้บันทึก</div>
              </div>
              
              <div>
                <div className="h-10 border-b border-white/10 print:border-slate-300 w-48 mx-auto mb-2" />
                <div>ลงชื่อ ..............................................................</div>
                <div className="mt-1 font-bold text-white print:text-slate-900">พี่เลี้ยงฝึกงาน (Job Supervisor / Mentor)</div>
                <div className="text-[10px] mt-0.5">ผู้นิเทศประเมินผลระดับพนักงาน</div>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
