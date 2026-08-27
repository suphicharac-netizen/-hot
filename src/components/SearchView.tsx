import React, { useState, useEffect } from 'react';
import {
  Search,
  RotateCcw,
  Layers,
  Filter,
  CheckCircle2,
  Clock,
  CircleDashed,
  Download,
  FolderKanban,
  FileSpreadsheet
} from 'lucide-react';
import { Project, SearchCriteria, OptionsData, PlanType, ProjectStatus } from '../types';
import { YEARS, TYPE_LIST, STATUS_LIST } from '../data/initialData';

interface SearchViewProps {
  options: OptionsData;
  allProjects: Project[];
  onSearch: (criteria: SearchCriteria) => Project[];
  onSelectProject: (project: Project) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  options,
  allProjects,
  onSearch,
  onSelectProject
}) => {
  const [issue, setIssue] = useState('');
  const [plan, setPlan] = useState('');
  const [name, setName] = useState('');
  const [responsible, setResponsible] = useState('');
  const [type, setType] = useState('');
  const [year, setYear] = useState('');
  const [status, setStatus] = useState('');
  const [minBudget, setMinBudget] = useState<number | ''>('');
  const [approvalNo, setApprovalNo] = useState('');
  const [approvalDate, setApprovalDate] = useState('');

  const [results, setResults] = useState<Project[]>(allProjects);
  const [hasSearched, setHasSearched] = useState(false);

  // Dynamic unique options derived from project data
  const uniqueResponsible = Array.from(
    new Set(allProjects.map((p) => p['หน่วยงานรับผิดชอบหลัก']).filter(Boolean))
  ).sort();

  const handleDoSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const criteria: SearchCriteria = {
      issue: issue || undefined,
      plan: plan || undefined,
      name: name || undefined,
      responsible: responsible || undefined,
      type: type || undefined,
      year: year || undefined,
      status: status || undefined,
      minBudget: minBudget !== '' ? Number(minBudget) : undefined,
      approvalNo: approvalNo || undefined,
      approvalDate: approvalDate || undefined
    };

    const res = onSearch(criteria);
    setResults(res);
    setHasSearched(true);
  };

  const handleReset = () => {
    setIssue('');
    setPlan('');
    setName('');
    setResponsible('');
    setType('');
    setYear('');
    setStatus('');
    setMinBudget('');
    setApprovalNo('');
    setApprovalDate('');
    setResults(allProjects);
    setHasSearched(false);
  };

  const handleShowAll = () => {
    handleReset();
    setResults(allProjects);
  };

  const formatMoney = (n: number | undefined) => {
    const num = Number(n) || 0;
    return num > 0 ? num.toLocaleString('th-TH') : '-';
  };

  const getStatusBadge = (st: ProjectStatus | string) => {
    switch (st) {
      case 'เสร็จสิ้น':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            เสร็จสิ้น
          </span>
        );
      case 'อยู่ระหว่างดำเนินการ':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" />
            กำลังดำเนินการ
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            <CircleDashed className="w-3 h-3 text-rose-600" />
            ไม่ดำเนินการ
          </span>
        );
    }
  };

  const getTypeBadge = (t: PlanType | string) => {
    let color = 'bg-slate-100 text-slate-700 border-slate-200';
    if (t === 'เพิ่มเติม') color = 'bg-sky-100 text-sky-800 border-sky-200';
    if (t === 'เปลี่ยนแปลง') color = 'bg-purple-100 text-purple-800 border-purple-200';
    if (t === 'แก้ไข') color = 'bg-orange-100 text-orange-800 border-orange-200';

    return (
      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${color}`}>
        {t || 'ฉบับแรก'}
      </span>
    );
  };

  // Export search results as CSV
  const handleExportCSV = () => {
    if (!results.length) return;
    const headers = [
      'ID',
      'ปี พ.ศ.',
      'ประเภท',
      'ที่',
      'ประเด็นการพัฒนา',
      'แผนงาน',
      'ชื่อโครงการ',
      'วัตถุประสงค์',
      'เป้าหมาย (ผลผลิตของโครงการ)',
      'งบฯ 2571',
      'งบฯ 2572',
      'งบฯ 2573',
      'งบฯ 2574',
      'งบฯ 2575',
      'หน่วยงานรับผิดชอบ',
      'แหล่งที่มาของงบประมาณ',
      'สถานะ'
    ];

    const rows = results.map((p, index) => [
      p.ID,
      `"${p['ปี พ.ศ.']}"`,
      `"${p['ประเภทรายการ'] || 'ฉบับแรก'}"`,
      index + 1,
      `"${p['ประเด็นการพัฒนา'] || ''}"`,
      `"${p['แผนงาน'] || ''}"`,
      `"${p['ชื่อโครงการ'].replace(/"/g, '""')}"`,
      `"${(p['วัตถุประสงค์'] || '').replace(/"/g, '""')}"`,
      `"${(p['เป้าหมาย (ผลผลิต)'] || '').replace(/"/g, '""')}"`,
      p['งบประมาณ 2571'] || 0,
      p['งบประมาณ 2572'] || 0,
      p['งบประมาณ 2573'] || 0,
      p['งบประมาณ 2574'] || 0,
      p['งบประมาณ 2575'] || 0,
      `"${p['หน่วยงานรับผิดชอบหลัก'] || ''}"`,
      `"${p['แหล่งที่มาของงบประมาณ'] || '-'}"`,
      `"${p['สถานะดำเนินงาน'] || ''}"`
    ]);

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `โครงการพัฒนาท้องถิ่น_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200 shadow-2xs flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
            <Search className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
              ระบบค้นหาโครงการแผนพัฒนาท้องถิ่น
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              ค้นหาตามประเด็นยุทธศาสตร์, แผนงาน, หน่วยงาน, งบประมาณ, ประเภทรายการ และมติการอนุมัติ
            </p>
          </div>
        </div>

        <button
          onClick={handleExportCSV}
          disabled={!results.length}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold transition shadow-2xs"
        >
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          ส่งออก CSV ({results.length})
        </button>
      </div>

      {/* Advanced Search Form */}
      <form
        onSubmit={handleDoSearch}
        className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200 shadow-2xs space-y-3 text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {/* Issue */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">ประเด็นการพัฒนา</label>
            <select
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none truncate text-xs"
            >
              <option value="">(ทั้งหมด)</option>
              {(options['ประเด็นการพัฒนา'] || []).map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>

          {/* Plan */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">แผนงาน</label>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none text-xs"
            >
              <option value="">(ทั้งหมด)</option>
              {(options['แผนงาน'] || []).map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>

          {/* Project Name */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">ชื่อโครงการ</label>
            <input
              type="text"
              placeholder="ระบุคำค้นหาชื่อโครงการ..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none text-xs"
            />
          </div>

          {/* Responsible Agency */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">หน่วยงานรับผิดชอบหลัก</label>
            <select
              value={responsible}
              onChange={(e) => setResponsible(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none text-xs"
            >
              <option value="">(ทั้งหมด)</option>
              {uniqueResponsible.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Type */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">ประเภทรายการ</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none text-xs"
            >
              <option value="">(ทั้งหมด)</option>
              {TYPE_LIST.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Fiscal Year */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">ปี พ.ศ.</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none text-xs"
            >
              <option value="">(ทั้งหมด)</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  พ.ศ. {y}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">สถานะดำเนินงาน</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none text-xs"
            >
              <option value="">(ทั้งหมด)</option>
              {STATUS_LIST.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Min Budget */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">งบประมาณขั้นต่ำ (บาท)</label>
            <input
              type="number"
              min="0"
              placeholder="เช่น 1000000"
              value={minBudget}
              onChange={(e) =>
                setMinBudget(e.target.value === '' ? '' : Number(e.target.value))
              }
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono text-xs"
            />
          </div>

          {/* Approval No */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">ครั้งที่อนุมัติ</label>
            <input
              type="text"
              placeholder="เช่น 1/2571"
              value={approvalNo}
              onChange={(e) => setApprovalNo(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none text-xs"
            />
          </div>

          {/* Approval Date */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">วันที่อนุมัติประกาศใช้</label>
            <input
              type="date"
              value={approvalDate}
              onChange={(e) => setApprovalDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none text-xs"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-2xs transition text-xs"
            >
              <Search className="w-3.5 h-3.5" />
              ค้นหาโครงการ
            </button>
            <button
              type="button"
              onClick={handleShowAll}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition text-xs"
            >
              <FolderKanban className="w-3.5 h-3.5 text-slate-500" />
              แสดงทั้งหมด
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-bold transition text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              เริ่มค้นหาใหม่
            </button>
          </div>

          <div className="text-slate-500 font-semibold text-xs">
            พบโครงการทั้งหมด: <strong className="text-slate-900">{results.length}</strong> รายการ
          </div>
        </div>
      </form>

      {/* Results Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-slate-800 text-white border-b border-slate-700">
                <th className="py-2.5 px-2.5 text-center w-12 font-bold">ID</th>
                <th className="py-2.5 px-2.5 font-bold text-center">ปี พ.ศ.</th>
                <th className="py-2.5 px-2.5 font-bold text-center">ประเภท</th>
                <th className="py-2.5 px-2.5 font-bold text-center w-10">ที่</th>
                <th className="py-2.5 px-2.5 font-bold min-w-[150px]">ประเด็นการพัฒนา</th>
                <th className="py-2.5 px-2.5 font-bold min-w-[130px]">แผนงาน</th>
                <th className="py-2.5 px-2.5 font-bold min-w-[200px]">ชื่อโครงการ</th>
                <th className="py-2.5 px-2.5 font-bold min-w-[180px]">วัตถุประสงค์</th>
                <th className="py-2.5 px-2.5 font-bold min-w-[180px]">เป้าหมาย (ผลผลิตของโครงการ)</th>
                <th className="py-2.5 px-2.5 font-bold text-right min-w-[100px]">งบฯ 2571</th>
                <th className="py-2.5 px-2.5 font-bold text-right min-w-[100px]">งบฯ 2572</th>
                <th className="py-2.5 px-2.5 font-bold text-right min-w-[100px]">งบฯ 2573</th>
                <th className="py-2.5 px-2.5 font-bold text-right min-w-[100px]">งบฯ 2574</th>
                <th className="py-2.5 px-2.5 font-bold text-right min-w-[100px]">งบฯ 2575</th>
                <th className="py-2.5 px-2.5 font-bold min-w-[130px]">หน่วยงานรับผิดชอบ</th>
                <th className="py-2.5 px-2.5 font-bold min-w-[120px]">แหล่งที่มาของงบประมาณ</th>
                <th className="py-2.5 px-2.5 font-bold text-center min-w-[120px]">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.length > 0 ? (
                results.map((p, idx) => (
                  <tr
                    key={p.ID}
                    onClick={() => onSelectProject(p)}
                    className="hover:bg-emerald-50/70 transition cursor-pointer group"
                  >
                    {/* 1. ID */}
                    <td className="py-2 px-2.5 text-center font-bold text-slate-900 font-mono group-hover:text-emerald-700 bg-slate-50/50">
                      #{p.ID}
                    </td>

                    {/* 2. ปี พ.ศ. */}
                    <td className="py-2 px-2.5 text-center font-mono font-semibold text-slate-700">
                      {p['ปี พ.ศ.']}
                    </td>

                    {/* 3. ประเภท */}
                    <td className="py-2 px-2.5 text-center">
                      {getTypeBadge(p['ประเภทรายการ'])}
                    </td>

                    {/* 4. ที่ */}
                    <td className="py-2 px-2.5 text-center font-mono text-slate-500">
                      {idx + 1}
                    </td>

                    {/* 5. ประเด็นการพัฒนา */}
                    <td className="py-2 px-2.5 text-slate-700 whitespace-normal max-w-[200px] leading-relaxed">
                      {p['ประเด็นการพัฒนา'] || '-'}
                    </td>

                    {/* 6. แผนงาน */}
                    <td className="py-2 px-2.5 text-slate-700 whitespace-normal max-w-[160px] leading-relaxed">
                      {p['แผนงาน'] || '-'}
                    </td>

                    {/* 7. ชื่อโครงการ */}
                    <td className="py-2 px-2.5 font-bold text-slate-900 group-hover:text-emerald-700 whitespace-normal min-w-[200px] max-w-[260px] leading-relaxed">
                      {p['ชื่อโครงการ']}
                    </td>

                    {/* 8. วัตถุประสงค์ */}
                    <td className="py-2 px-2.5 text-slate-600 whitespace-normal min-w-[180px] max-w-[240px] leading-relaxed">
                      {p['วัตถุประสงค์'] || '-'}
                    </td>

                    {/* 9. เป้าหมาย (ผลผลิตของโครงการ) */}
                    <td className="py-2 px-2.5 text-slate-600 whitespace-normal min-w-[180px] max-w-[240px] leading-relaxed">
                      {p['เป้าหมาย (ผลผลิต)'] || '-'}
                    </td>

                    {/* 10. งบฯ 2571 */}
                    <td className="py-2 px-2.5 text-right font-mono text-slate-800 font-medium">
                      {formatMoney(p['งบประมาณ 2571'])}
                    </td>

                    {/* 11. งบฯ 2572 */}
                    <td className="py-2 px-2.5 text-right font-mono text-slate-800 font-medium">
                      {formatMoney(p['งบประมาณ 2572'])}
                    </td>

                    {/* 12. งบฯ 2573 */}
                    <td className="py-2 px-2.5 text-right font-mono text-slate-800 font-medium">
                      {formatMoney(p['งบประมาณ 2573'])}
                    </td>

                    {/* 13. งบฯ 2574 */}
                    <td className="py-2 px-2.5 text-right font-mono text-slate-800 font-medium">
                      {formatMoney(p['งบประมาณ 2574'])}
                    </td>

                    {/* 14. งบฯ 2575 */}
                    <td className="py-2 px-2.5 text-right font-mono text-slate-800 font-medium">
                      {formatMoney(p['งบประมาณ 2575'])}
                    </td>

                    {/* 15. หน่วยงานรับผิดชอบ */}
                    <td className="py-2 px-2.5 text-slate-700 font-medium">
                      {p['หน่วยงานรับผิดชอบหลัก'] || '-'}
                    </td>

                    {/* 16. แหล่งที่มาของงบประมาณ */}
                    <td className="py-2 px-2.5 text-slate-600">
                      {p['แหล่งที่มาของงบประมาณ'] || '-'}
                    </td>

                    {/* 17. สถานะ */}
                    <td className="py-2 px-2.5 text-center">
                      {getStatusBadge(p['สถานะดำเนินงาน'])}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={17} className="p-8 text-center text-slate-400 text-xs">
                    ไม่พบโครงการที่ตรงกับเงื่อนไขการค้นหา
                  </td>
                </tr>
              )}
            </tbody>
            {results.length > 0 && (
              <tfoot>
                <tr className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300">
                  <td colSpan={9} className="py-2.5 px-3 text-right">
                    รวมงบประมาณ ({results.length} รายการ):
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono text-emerald-800">
                    {formatMoney(results.reduce((s, p) => s + (p['งบประมาณ 2571'] || 0), 0))}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono text-emerald-800">
                    {formatMoney(results.reduce((s, p) => s + (p['งบประมาณ 2572'] || 0), 0))}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono text-emerald-800">
                    {formatMoney(results.reduce((s, p) => s + (p['งบประมาณ 2573'] || 0), 0))}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono text-emerald-800">
                    {formatMoney(results.reduce((s, p) => s + (p['งบประมาณ 2574'] || 0), 0))}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono text-emerald-800">
                    {formatMoney(results.reduce((s, p) => s + (p['งบประมาณ 2575'] || 0), 0))}
                  </td>
                  <td colSpan={3} className="py-2.5 px-2.5 text-slate-500 font-normal">
                    บาท
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};
