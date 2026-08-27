import React, { useState, useMemo } from 'react';
import {
  Coins,
  Plus,
  Calendar,
  X,
  Save,
  Search,
  RotateCcw,
  ListFilter,
  Printer,
  Download,
  Building2,
  Layers,
  FileText,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Landmark,
  FileSpreadsheet,
  Tag,
  FolderOpen,
  Menu,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Clock,
  PieChart,
  ShieldCheck,
  Check
} from 'lucide-react';
import {
  BudgetApproval,
  Project,
  BudgetStatus,
  OptionsData
} from '../types';
import { YEARS, ORG_NAME } from '../data/initialData';

// Standard e-LAAS / e-Plan Budget Sources as requested
export const ELAAS_BUDGET_SOURCES = [
  'เทศบัญญัติงบประมาณรายจ่ายประจำปี',
  'เงินสะสม(จ่ายขาดเงินสะสม)',
  'โอนเพิ่ม /โอนลด /โอนตั้งจ่ายเป็นรายการใหม่',
  'เงินอุดหนุนจาก อบจ. ขอนแก่น',
  'งบประมาณสนับสนุนจากหน่วยงานอื่น'
] as const;

interface BudgetApprovalViewProps {
  budgetApprovals: BudgetApproval[];
  onSaveBudgetApproval: (data: Partial<BudgetApproval>) => void;
  onDeleteBudgetApproval: (id: number) => void;
  globalFiscalYear: number;
  projects?: Project[];
  options?: OptionsData;
  onSelectProject?: (p: Project) => void;
  onSaveProject?: (p: Partial<Project> & { ID: number }) => void;
  onToggleMobile?: () => void;
}

export const BudgetApprovalView: React.FC<BudgetApprovalViewProps> = ({
  budgetApprovals,
  onSaveBudgetApproval,
  onDeleteBudgetApproval,
  globalFiscalYear,
  projects = [],
  options,
  onSelectProject,
  onSaveProject,
  onToggleMobile
}) => {
  // =========================================================================
  // 1. SEARCH & FILTER STATE (ตามเงื่อนไขข้อ 1)
  // =========================================================================
  const [filterStrategy, setFilterStrategy] = useState<string>('ทั้งหมด');
  const [filterProjectName, setFilterProjectName] = useState<string>('');
  const [filterMinBudget, setFilterMinBudget] = useState<string>('');
  const [filterMaxBudget, setFilterMaxBudget] = useState<string>('');
  const [filterProjectType, setFilterProjectType] = useState<string>('ทั้งหมด');
  const [approvalStatusRadio, setApprovalStatusRadio] = useState<'all' | 'approved' | 'unapproved'>('unapproved');
  const [selectedFiscalYear, setSelectedFiscalYear] = useState<string>(String(globalFiscalYear));

  // Modal: 'เพิ่มอนุมัติงบประมาณ' (ตามเงื่อนไขข้อ 3)
  const [approvalModalProject, setApprovalModalProject] = useState<Project | null>(null);
  const [formProjectName, setFormProjectName] = useState<string>('');
  const [formApprovalDate, setFormApprovalDate] = useState<string>('');
  const [formOrdinance, setFormOrdinance] = useState<string>('เลือก');
  const [formAccumulatedFund, setFormAccumulatedFund] = useState<string>('เลือก');
  const [formTransferChange, setFormTransferChange] = useState<string>('เลือก');
  const [formPAOKhonKaen, setFormPAOKhonKaen] = useState<string>('เลือก');
  const [formOtherAgency, setFormOtherAgency] = useState<string>('เลือก');
  const [formBudgetSource, setFormBudgetSource] = useState<string>(ELAAS_BUDGET_SOURCES[0]);
  const [formApprovedAmount, setFormApprovedAmount] = useState<number | ''>('');
  const [formNote, setFormNote] = useState<string>('');

  // Modal: 'รายงานยอดงบประมาณคงเหลือ'
  const [isBalanceReportOpen, setIsBalanceReportOpen] = useState<boolean>(false);

  // Helper formatting
  const formatMoney = (n: number) => {
    return (Number(n) || 0).toLocaleString('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const formatMoneyNoDec = (n: number) => {
    return (Number(n) || 0).toLocaleString('th-TH');
  };

  // Extract unique strategies (ยุทธศาสตร์ / ประเด็นการพัฒนา)
  const strategyList = useMemo(() => {
    if (options?.['ประเด็นการพัฒนา'] && options['ประเด็นการพัฒนา'].length > 0) {
      return options['ประเด็นการพัฒนา'];
    }
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p['ประเด็นการพัฒนา']) set.add(p['ประเด็นการพัฒนา']);
    });
    return Array.from(set);
  }, [options, projects]);

  // Handle Reset Filter / เริ่มค้นหาใหม่
  const handleResetFilters = () => {
    setFilterStrategy('ทั้งหมด');
    setFilterProjectName('');
    setFilterMinBudget('');
    setFilterMaxBudget('');
    setFilterProjectType('ทั้งหมด');
    setApprovalStatusRadio('all');
  };

  // Handle Show All / แสดงทั้งหมด
  const handleShowAll = () => {
    setFilterStrategy('ทั้งหมด');
    setFilterProjectName('');
    setFilterMinBudget('');
    setFilterMaxBudget('');
    setFilterProjectType('ทั้งหมด');
    setApprovalStatusRadio('all');
  };

  // Check if a project is approved
  const isProjectApproved = (p: Project): boolean => {
    const approvedAmt = Number(p['งบประมาณที่อนุมัติ']) || 0;
    const status = p['สถานะงบประมาณ'];
    return (
      approvedAmt > 0 ||
      status === 'ได้รับการจัดสรรงบประมาณแล้ว (มีงบพร้อมใช้)' ||
      p['โครงการอนุมัติตามเทศบัญญัติ'] === 'ใช่' ||
      p['โครงการอนุมัติจากเงินสะสม'] === 'ใช่' ||
      p['โครงการอนุมัติจากโอนเปลี่ยนแปลง'] === 'ใช่' ||
      p['โครงการอนุมัติจากอบจ'] === 'ใช่' ||
      p['โครงการอนุมัติจากหน่วยงานอื่น'] === 'ใช่'
    );
  };

  // Target Year helper
  const targetYear = selectedFiscalYear === 'all' ? globalFiscalYear : parseInt(selectedFiscalYear, 10);

  // Filtered Projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      // 1. Fiscal Year Match
      if (selectedFiscalYear !== 'all') {
        const yr = parseInt(selectedFiscalYear, 10);
        const hasBudgetInYear = Number(p[`งบประมาณ ${yr}` as keyof Project]) > 0;
        const isRecordedYear = String(p['ปี พ.ศ.']) === selectedFiscalYear;
        const isApproved = isProjectApproved(p);
        if (!hasBudgetInYear && !isRecordedYear && !isApproved) {
          return false;
        }
      }

      // 2. Strategy Filter (ยุทธศาสตร์ อปท.)
      if (filterStrategy !== 'ทั้งหมด' && p['ประเด็นการพัฒนา'] !== filterStrategy) {
        return false;
      }

      // 3. Project Name Filter
      if (filterProjectName.trim()) {
        const query = filterProjectName.toLowerCase().trim();
        const name = (p['ชื่อโครงการ'] || '').toLowerCase();
        const ordName = (p['ชื่อโครงการตามข้อบัญญัติ'] || '').toLowerCase();
        const obj = (p['วัตถุประสงค์'] || '').toLowerCase();
        const plan = (p['แผนงาน'] || '').toLowerCase();
        if (!name.includes(query) && !ordName.includes(query) && !obj.includes(query) && !plan.includes(query)) {
          return false;
        }
      }

      // 4. Budget Range Filter (งบประมาณ เริ่ม - ถึง)
      const projectPlannedBudget = Number(p[`งบประมาณ ${targetYear}` as keyof Project]) || 0;
      if (filterMinBudget !== '') {
        const min = Number(filterMinBudget);
        if (!isNaN(min) && projectPlannedBudget < min) return false;
      }
      if (filterMaxBudget !== '') {
        const max = Number(filterMaxBudget);
        if (!isNaN(max) && projectPlannedBudget > max) return false;
      }

      // 5. Project Type Filter (ประเภทโครงการ)
      if (filterProjectType !== 'ทั้งหมด') {
        if (filterProjectType === 'โครงการตามข้อบัญญัติ/เทศบัญญัติ') {
          if (p['โครงการอนุมัติตามเทศบัญญัติ'] !== 'ใช่' && p['โครงการตามข้อบัญญัติ_ผ02_1'] !== 'ใช่') return false;
        } else if (filterProjectType === 'โครงการเงินสะสม(จ่ายขาดเงินสะสม)') {
          if (p['โครงการอนุมัติจากเงินสะสม'] !== 'ใช่' && p['โครงการเงินสะสม'] !== 'ใช่' && p['แหล่งที่มาของงบประมาณ'] !== 'เงินสะสม(จ่ายขาดเงินสะสม)') return false;
        } else if (filterProjectType === 'โครงการโอนเพิ่ม /โอนลด /โอนตั้งจ่ายเป็นรายการใหม่') {
          if (p['โครงการอนุมัติจากโอนเปลี่ยนแปลง'] !== 'ใช่' && p['โครงการขออนุมัติโอนเปลี่ยนแปลง'] !== 'ใช่') return false;
        } else if (filterProjectType === 'โครงการเงินอุดหนุนจาก อบจ. ขอนแก่น') {
          if (p['โครงการอนุมัติจากอบจ'] !== 'ใช่' && p['แหล่งที่มาของงบประมาณ'] !== 'เงินอุดหนุนจาก อบจ. ขอนแก่น') return false;
        } else if (filterProjectType === 'โครงการงบประมาณสนับสนุนจากหน่วยงานอื่น') {
          if (p['โครงการอนุมัติจากหน่วยงานอื่น'] !== 'ใช่' && p['แหล่งที่มาของงบประมาณ'] !== 'งบประมาณสนับสนุนจากหน่วยงานอื่น') return false;
        }
      }

      // 6. Approval Status Radio Buttons (( ) โครงการที่อนุมัติแล้ว / (•) โครงการที่ยังไม่อนุมัติ)
      const approved = isProjectApproved(p);
      if (approvalStatusRadio === 'approved' && !approved) return false;
      if (approvalStatusRadio === 'unapproved' && approved) return false;

      return true;
    });
  }, [
    projects,
    selectedFiscalYear,
    filterStrategy,
    filterProjectName,
    filterMinBudget,
    filterMaxBudget,
    filterProjectType,
    approvalStatusRadio,
    targetYear
  ]);

  // Group Projects by Strategy (ประเด็นการพัฒนา / ยุทธศาสตร์)
  const groupedProjects = useMemo(() => {
    const map = new Map<string, Project[]>();

    filteredProjects.forEach((p) => {
      const strat = p['ประเด็นการพัฒนา'] || 'ยุทธศาสตร์อื่นๆ / ยังไม่ระบุ';
      if (!map.has(strat)) {
        map.set(strat, []);
      }
      map.get(strat)!.push(p);
    });

    return Array.from(map.entries()).map(([strategyName, items]) => {
      const totalPlanned = items.reduce(
        (sum, item) => sum + (Number(item[`งบประมาณ ${targetYear}` as keyof Project]) || 0),
        0
      );
      const totalApproved = items.reduce(
        (sum, item) => sum + (Number(item['งบประมาณที่อนุมัติ']) || 0),
        0
      );
      const approvedCount = items.filter(isProjectApproved).length;

      return {
        strategyName,
        items,
        totalPlanned,
        totalApproved,
        totalBalance: totalPlanned - totalApproved,
        approvedCount,
        unapprovedCount: items.length - approvedCount
      };
    });
  }, [filteredProjects, targetYear]);

  // Global KPIs for view
  const overallStats = useMemo(() => {
    const totalCount = filteredProjects.length;
    const approvedCount = filteredProjects.filter(isProjectApproved).length;
    const unapprovedCount = totalCount - approvedCount;
    const totalPlanned = filteredProjects.reduce(
      (sum, p) => sum + (Number(p[`งบประมาณ ${targetYear}` as keyof Project]) || 0),
      0
    );
    const totalApproved = filteredProjects.reduce(
      (sum, p) => sum + (Number(p['งบประมาณที่อนุมัติ']) || 0),
      0
    );
    const totalBalance = Math.max(0, totalPlanned - totalApproved);

    return {
      totalCount,
      approvedCount,
      unapprovedCount,
      totalPlanned,
      totalApproved,
      totalBalance
    };
  }, [filteredProjects, targetYear]);

  // =========================================================================
  // 3. MODAL: เปิดฟอร์ม 'เพิ่มอนุมัติงบประมาณ' (เมื่อกดปุ่ม [+ อนุมัติข้อมูล])
  // =========================================================================
  const openApprovalFormModal = (p: Project) => {
    setApprovalModalProject(p);
    setFormProjectName(p['ชื่อโครงการตามข้อบัญญัติ'] || p['ชื่อโครงการ']);

    const todayDate = new Date().toISOString().split('T')[0];
    setFormApprovalDate(p['วันที่อนุมัติงบประมาณ'] || p['วันที่บันทึก']?.split(' ')[0] || todayDate);

    // Initial Dropdown values for e-LAAS approval checkboxes/dropdowns
    setFormOrdinance(p['โครงการอนุมัติตามเทศบัญญัติ'] || (p['โครงการตามข้อบัญญัติ_ผ02_1'] === 'ใช่' ? 'ใช่' : 'ใช่'));
    setFormAccumulatedFund(p['โครงการอนุมัติจากเงินสะสม'] || (p['โครงการเงินสะสม'] === 'ใช่' ? 'ใช่' : 'ไม่ใช่'));
    setFormTransferChange(p['โครงการอนุมัติจากโอนเปลี่ยนแปลง'] || (p['โครงการขออนุมัติโอนเปลี่ยนแปลง'] === 'ใช่' ? 'ใช่' : 'ไม่ใช่'));
    setFormPAOKhonKaen(p['โครงการอนุมัติจากอบจ'] || 'ไม่ใช่');
    setFormOtherAgency(p['โครงการอนุมัติจากหน่วยงานอื่น'] || 'ไม่ใช่');

    // Budget Source
    setFormBudgetSource(
      (p['แหล่งที่มาของงบประมาณ'] as any) || ELAAS_BUDGET_SOURCES[0]
    );

    // Approved Amount
    const currentApproved = Number(p['งบประมาณที่อนุมัติ']) || 0;
    const plannedForYear = Number(p[`งบประมาณ ${targetYear}` as keyof Project]) || 0;
    setFormApprovedAmount(currentApproved > 0 ? currentApproved : (plannedForYear > 0 ? plannedForYear : ''));

    setFormNote(p['การอ้างอิงแผน'] || `อนุมัติตามเทศบัญญัติงบประมาณรายจ่าย ประจำปี พ.ศ. ${targetYear}`);
  };

  // Save Modal Form
  const handleSaveApprovalForm = () => {
    if (!approvalModalProject || !onSaveProject) return;

    const approvedAmt = formApprovedAmount === '' ? 0 : Number(formApprovedAmount);

    onSaveProject({
      ID: approvalModalProject.ID,
      'ชื่อโครงการตามข้อบัญญัติ': formProjectName.trim() || approvalModalProject['ชื่อโครงการ'],
      'วันที่อนุมัติงบประมาณ': formApprovalDate,
      'แหล่งที่มาของงบประมาณ': formBudgetSource,
      'งบประมาณที่อนุมัติ': approvedAmt,
      'สถานะงบประมาณ': approvedAmt > 0
        ? 'ได้รับการจัดสรรงบประมาณแล้ว (มีงบพร้อมใช้)'
        : 'ได้รับการจัดสรรงบประมาณแล้ว (มีงบพร้อมใช้)',
      'โครงการอนุมัติตามเทศบัญญัติ': formOrdinance,
      'โครงการอนุมัติจากเงินสะสม': formAccumulatedFund,
      'โครงการอนุมัติจากโอนเปลี่ยนแปลง': formTransferChange,
      'โครงการอนุมัติจากอบจ': formPAOKhonKaen,
      'โครงการอนุมัติจากหน่วยงานอื่น': formOtherAgency,
      'โครงการตามข้อบัญญัติ_ผ02_1': formOrdinance === 'ใช่' ? 'ใช่' : 'ไม่ใช่',
      'โครงการตามแผนการดำเนินงาน_ผด02': 'ใช่',
      'การอ้างอิงแผน': formNote.trim()
    });

    setApprovalModalProject(null);
  };

  return (
    <div id="budget-approval-view" className="space-y-4">
      {/* ========================================================================= */}
      {/* SECTION 1: SEARCH FILTER SECTION (ตามรูปที่ 1 และเงื่อนไขข้อ 1)              */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white px-4 py-2.5 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            {onToggleMobile && (
              <button
                onClick={onToggleMobile}
                className="lg:hidden p-1.5 rounded-lg bg-emerald-900/50 text-white hover:bg-emerald-900 cursor-pointer"
                aria-label="เปิดเมนู"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
            <div className="p-1.5 rounded-lg bg-emerald-900/60 border border-emerald-500/30">
              <Landmark className="w-4 h-4 text-emerald-300" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold leading-tight flex items-center gap-2">
                <span>ระบบค้นหาและอนุมัติงบประมาณรายโครงการ (e-LAAS / e-Plan)</span>
                <span className="text-[11px] font-normal px-2 py-0.5 rounded-full bg-emerald-900/60 border border-emerald-400/40 text-emerald-200">
                  {ORG_NAME}
                </span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* ปุ่มรองขวามือสุด: [🖨️ รายงานยอดงบประมาณคงเหลือ] */}
            <button
              type="button"
              onClick={() => setIsBalanceReportOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-900/80 hover:bg-emerald-950 text-emerald-100 hover:text-white text-xs font-semibold border border-emerald-500/40 shadow-2xs transition cursor-pointer"
              title="ดูและพิมพ์รายงานยอดงบประมาณคงเหลือ"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-300" />
              <span>รายงานยอดงบประมาณคงเหลือ</span>
            </button>

            <span className="text-xs text-emerald-100 hidden sm:inline">ปีงบประมาณ:</span>
            <select
              value={selectedFiscalYear}
              onChange={(e) => setSelectedFiscalYear(e.target.value)}
              className="text-xs bg-emerald-900/90 border border-emerald-500/60 text-white rounded-md px-2.5 py-1 font-bold focus:outline-none cursor-pointer"
            >
              <option value="all">ทุกปี (2571-2575)</option>
              {YEARS.map((y) => (
                <option key={y} value={String(y)}>พ.ศ. {y}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Inputs Container - Clean, Airy, Reduced Padding & Soft Borders */}
        <div className="p-3 sm:p-3.5 space-y-2.5 bg-slate-50/40 border-b border-slate-100">
          {/* บรรทัดที่ 1 (Grid 4 คอลัมน์): [ประเด็นการพัฒนา ∨] | [ประเภทโครงการ ∨] | [🔍 ค้นหาชื่อโครงการ...] | [ช่วงงบประมาณ (บาท)] */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {/* 1. ประเด็นการพัฒนา ∨ */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                ประเด็นการพัฒนา
              </label>
              <select
                value={filterStrategy}
                onChange={(e) => setFilterStrategy(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1.5 focus:ring-emerald-500 shadow-2xs cursor-pointer truncate"
              >
                <option value="ทั้งหมด">-- ทุกประเด็นการพัฒนา --</option>
                {strategyList.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. ประเภทโครงการ ∨ */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                ประเภทโครงการ
              </label>
              <select
                value={filterProjectType}
                onChange={(e) => setFilterProjectType(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1.5 focus:ring-emerald-500 shadow-2xs cursor-pointer truncate"
              >
                <option value="ทั้งหมด">-- ทุกประเภทโครงการ --</option>
                <option value="โครงการตามข้อบัญญัติ/เทศบัญญัติ">โครงการตามข้อบัญญัติ/เทศบัญญัติ</option>
                <option value="โครงการเงินสะสม(จ่ายขาดเงินสะสม)">โครงการเงินสะสม(จ่ายขาดเงินสะสม)</option>
                <option value="โครงการโอนเพิ่ม /โอนลด /โอนตั้งจ่ายเป็นรายการใหม่">โครงการโอนเพิ่ม/โอนลด/โอนตั้งจ่ายเป็นรายการใหม่</option>
                <option value="โครงการเงินอุดหนุนจาก อบจ. ขอนแก่น">โครงการเงินอุดหนุนจาก อบจ. ขอนแก่น</option>
                <option value="โครงการงบประมาณสนับสนุนจากหน่วยงานอื่น">โครงการงบประมาณสนับสนุนจากหน่วยงานอื่น</option>
              </select>
            </div>

            {/* 3. 🔍 ค้นหาชื่อโครงการ... */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                ชื่อโครงการ
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={filterProjectName}
                  onChange={(e) => setFilterProjectName(e.target.value)}
                  placeholder="ค้นหาชื่อโครงการ..."
                  className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1.5 focus:ring-emerald-500 shadow-2xs"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* 4. ช่วงงบประมาณ (บาท) */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                ช่วงงบประมาณ (บาท)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={filterMinBudget}
                  onChange={(e) => setFilterMinBudget(e.target.value)}
                  placeholder="ต่ำสุด"
                  className="w-1/2 bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1.5 focus:ring-emerald-500 shadow-2xs font-mono"
                />
                <span className="text-slate-400 font-bold">-</span>
                <input
                  type="number"
                  value={filterMaxBudget}
                  onChange={(e) => setFilterMaxBudget(e.target.value)}
                  placeholder="สูงสุด"
                  className="w-1/2 bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1.5 focus:ring-emerald-500 shadow-2xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* บรรทัดที่ 2: Radio Buttons (ซ้าย) & Action Buttons (ขวา) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-200/60">
            {/* ตัวเลือกสถานะ Radio Buttons ฝั่งซ้าย */}
            <div className="flex items-center gap-3.5 text-xs font-medium text-slate-700">
              <span className="text-slate-500 text-[11px]">สถานะ:</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer hover:text-emerald-700">
                <input
                  type="radio"
                  name="approvalRadio"
                  checked={approvalStatusRadio === 'all'}
                  onChange={() => setApprovalStatusRadio('all')}
                  className="text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5 cursor-pointer"
                />
                <span>ทั้งหมด</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer hover:text-emerald-700">
                <input
                  type="radio"
                  name="approvalRadio"
                  checked={approvalStatusRadio === 'approved'}
                  onChange={() => setApprovalStatusRadio('approved')}
                  className="text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5 cursor-pointer"
                />
                <span className="text-emerald-700 font-semibold">อนุมัติแล้ว</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer hover:text-emerald-700">
                <input
                  type="radio"
                  name="approvalRadio"
                  checked={approvalStatusRadio === 'unapproved'}
                  onChange={() => setApprovalStatusRadio('unapproved')}
                  className="text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5 cursor-pointer"
                />
                <span className="text-amber-700 font-semibold">ยังไม่อนุมัติ</span>
              </label>
            </div>

            {/* กลุ่มปุ่มกด [🔍 ค้นหา] [แสดงทั้งหมด] [เริ่มใหม่] ขวามือ */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>ค้นหา</span>
              </button>

              <button
                type="button"
                onClick={handleShowAll}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200 shadow-2xs transition cursor-pointer"
              >
                <ListFilter className="w-3.5 h-3.5 text-slate-500" />
                <span>แสดงทั้งหมด</span>
              </button>

              <button
                type="button"
                onClick={handleResetFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200 shadow-2xs transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>เริ่มใหม่</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick KPI Stat strip */}
        <div className="px-4 py-2 bg-emerald-50/40 text-xs border-t border-slate-200 flex items-center justify-between flex-wrap gap-2 text-slate-600">
          <div className="flex items-center gap-3">
            <span>
              พบโครงการตามเงื่อนไข: <strong className="text-slate-900">{overallStats.totalCount}</strong> โครงการ
            </span>
            <span>•</span>
            <span>
              อนุมัติแล้ว: <strong className="text-emerald-700">{overallStats.approvedCount}</strong> โครงการ
            </span>
            <span>•</span>
            <span>
              ยังไม่อนุมัติ: <strong className="text-amber-700">{overallStats.unapprovedCount}</strong> โครงการ
            </span>
          </div>

          <div className="flex items-center gap-4 font-mono font-bold">
            <span>
              งบตามแผน: <span className="text-slate-800">฿{formatMoneyNoDec(overallStats.totalPlanned)}</span>
            </span>
            <span>
              อนุมัติแล้ว: <span className="text-emerald-700">฿{formatMoneyNoDec(overallStats.totalApproved)}</span>
            </span>
            <span>
              งบคงเหลือ: <span className="text-indigo-700">฿{formatMoneyNoDec(overallStats.totalBalance)}</span>
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: TABLE OF PROJECTS GROUPED BY STRATEGY (ตามเงื่อนไขข้อ 2)        */}
      {/* ========================================================================= */}
      <div className="space-y-4">
        {groupedProjects.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-2xs">
            <Coins className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">ไม่พบข้อมูลโครงการตามเงื่อนไขการค้นหา</h3>
            <p className="text-xs text-slate-400 mt-1">
              ลองปรับเปลี่ยนตัวกรอง หรือกดปุ่ม "แสดงทั้งหมด" หรือ "เริ่มค้นหาใหม่" ด้านบน
            </p>
            <button
              type="button"
              onClick={handleShowAll}
              className="mt-3 px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer shadow-2xs"
            >
              แสดงโครงการทั้งหมด
            </button>
          </div>
        ) : (
          groupedProjects.map((group, groupIdx) => (
            <div
              key={group.strategyName}
              className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden"
            >
              {/* Group Header: Strategy Name & Summary */}
              <div className="bg-slate-100/90 px-4 py-2.5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center text-xs font-bold shrink-0">
                    {groupIdx + 1}
                  </span>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                      ยุทธศาสตร์: {group.strategyName}
                    </h3>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>จำนวน {group.items.length} โครงการ</span>
                      <span>•</span>
                      <span className="text-emerald-700 font-semibold">
                        อนุมัติแล้ว {group.approvedCount} โครงการ
                      </span>
                      <span>•</span>
                      <span className="text-amber-700 font-semibold">
                        ยังไม่อนุมัติ {group.unapprovedCount} โครงการ
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono self-end md:self-center">
                  <div className="px-2.5 py-1 rounded-md bg-white border border-slate-200">
                    <span className="text-slate-500 text-[10px] block">งบประมาณตามแผน</span>
                    <span className="font-bold text-slate-800">฿{formatMoneyNoDec(group.totalPlanned)}</span>
                  </div>
                  <div className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200">
                    <span className="text-emerald-700 text-[10px] block">อนุมัติแล้ว</span>
                    <span className="font-bold text-emerald-800">฿{formatMoneyNoDec(group.totalApproved)}</span>
                  </div>
                  <div className="px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-200">
                    <span className="text-indigo-700 text-[10px] block">งบคงเหลือ</span>
                    <span className="font-bold text-indigo-800">฿{formatMoneyNoDec(group.totalBalance)}</span>
                  </div>
                </div>
              </div>

              {/* Table of items in this Strategy */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
                      <th className="py-2.5 px-3 w-12 text-center">ลำดับ</th>
                      {/* คอลัมน์ด้านซ้ายสุดให้มีปุ่ม [+ อนุมัติข้อมูล] (สีเขียว) */}
                      <th className="py-2.5 px-3 w-32 text-center bg-emerald-50/60 text-emerald-900 border-r border-emerald-100">
                        อนุมัติงบประมาณ
                      </th>
                      <th className="py-2.5 px-3 min-w-[260px]">ชื่อโครงการ (ตามแผนพัฒนาท้องถิ่น)</th>
                      <th className="py-2.5 px-3 text-right w-32 whitespace-nowrap">
                        งบตามแผน ({targetYear})
                      </th>
                      <th className="py-2.5 px-3 min-w-[180px]">แหล่งที่มาของงบประมาณ</th>
                      <th className="py-2.5 px-3 text-right w-32 text-emerald-800 font-bold whitespace-nowrap">
                        งบประมาณที่อนุมัติ
                      </th>
                      <th className="py-2.5 px-3 text-center w-28 whitespace-nowrap">
                        วันที่อนุมัติ
                      </th>
                      <th className="py-2.5 px-3 text-center w-28">สถานะ</th>
                      <th className="py-2.5 px-3 min-w-[130px]">หน่วยงานรับผิดชอบ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {group.items.map((project, idx) => {
                      const plannedBudget = Number(project[`งบประมาณ ${targetYear}` as keyof Project]) || 0;
                      const approvedBudget = Number(project['งบประมาณที่อนุมัติ']) || 0;
                      const isApproved = isProjectApproved(project);

                      return (
                        <tr
                          key={project.ID}
                          className={`hover:bg-emerald-50/30 transition ${
                            isApproved ? 'bg-emerald-50/10' : ''
                          }`}
                        >
                          <td className="py-2.5 px-3 text-center text-slate-500 font-mono font-semibold">
                            {idx + 1}
                          </td>

                          {/* คอลัมน์ด้านซ้ายสุด: ปุ่ม [+ อนุมัติข้อมูล] (สีเขียว) */}
                          <td className="py-2 px-3 text-center bg-emerald-50/30 border-r border-emerald-100">
                            <button
                              type="button"
                              onClick={() => openApprovalFormModal(project)}
                              className="inline-flex items-center justify-center gap-1 w-full px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-2xs hover:shadow-xs transition cursor-pointer whitespace-nowrap"
                              title="คลิกเพื่อเปิดฟอร์มอนุมัติงบประมาณ"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>อนุมัติข้อมูล</span>
                            </button>
                          </td>

                          {/* ชื่อโครงการตามแผน */}
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-900 leading-snug">
                              {project['ชื่อโครงการ']}
                            </div>
                            {project['ชื่อโครงการตามข้อบัญญัติ'] && project['ชื่อโครงการตามข้อบัญญัติ'] !== project['ชื่อโครงการ'] && (
                              <div className="text-[11px] text-emerald-800 font-medium mt-0.5 flex items-center gap-1">
                                <span className="text-[10px] text-slate-400">ตามเทศบัญญัติ:</span>
                                <span>{project['ชื่อโครงการตามข้อบัญญัติ']}</span>
                              </div>
                            )}
                            <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                              <span>แผนงาน: {project['แผนงาน'] || '-'}</span>
                              <span>•</span>
                              <span className="text-emerald-700 bg-emerald-50 px-1 py-0.2 rounded border border-emerald-200">
                                {project['ประเภทรายการ'] || 'ฉบับแรก'}
                              </span>
                            </div>
                          </td>

                          {/* งบตามแผน */}
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-700">
                            {plannedBudget > 0 ? `฿${formatMoneyNoDec(plannedBudget)}` : '-'}
                          </td>

                          {/* แหล่งที่มาของงบประมาณ */}
                          <td className="py-2.5 px-3">
                            {isApproved ? (
                              <div className="text-slate-800 font-medium flex items-center gap-1">
                                <Tag className="w-3 h-3 text-emerald-600 shrink-0" />
                                <span className="truncate">{project['แหล่งที่มาของงบประมาณ'] || ELAAS_BUDGET_SOURCES[0]}</span>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-[11px] italic">- ยังไม่ได้จัดสรร -</span>
                            )}
                          </td>

                          {/* งบประมาณที่อนุมัติ */}
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                            {approvedBudget > 0 ? (
                              `฿${formatMoneyNoDec(approvedBudget)}`
                            ) : (
                              <span className="text-slate-300 font-normal">-</span>
                            )}
                          </td>

                          {/* วันที่อนุมัติ */}
                          <td className="py-2.5 px-3 text-center text-slate-600 font-mono text-[11px]">
                            {project['วันที่อนุมัติงบประมาณ'] || (isApproved ? 'อนุมัติแล้ว' : '-')}
                          </td>

                          {/* สถานะ */}
                          <td className="py-2.5 px-3 text-center">
                            {isApproved ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                อนุมัติแล้ว
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-300">
                                ยังไม่อนุมัติ
                              </span>
                            )}
                          </td>

                          {/* หน่วยงานรับผิดชอบ */}
                          <td className="py-2.5 px-3 text-slate-700 truncate">
                            {project['หน่วยงานรับผิดชอบหลัก'] || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ========================================================================= */}
      {/* SECTION 3: MODAL ฟอร์ม 'เพิ่มอนุมัติงบประมาณ' (Compact 100% No Scrollbar)     */}
      {/* ========================================================================= */}
      {approvalModalProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setApprovalModalProject(null);
          }}
        >
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col my-auto max-h-[90vh]">
            {/* Modal Header - Reduced height by 40% */}
            <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white px-4 py-2 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-md bg-emerald-900/60 border border-emerald-500/40">
                  <Landmark className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-tight">
                    เพิ่มอนุมัติงบประมาณ
                  </h3>
                  <p className="text-[10px] text-emerald-200">
                    ปรับปรุงข้อมูลการอนุมัติงบประมาณรายโครงการ (ตามระบบ e-LAAS / e-Plan)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setApprovalModalProject(null)}
                className="p-1 rounded-md hover:bg-emerald-900/50 text-emerald-100 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body - Tight Spacing & Compact Fields */}
            <div className="p-3.5 sm:p-4 overflow-y-auto space-y-2 text-xs">
              {/* 1. แสดงข้อมูลเดิม: ชื่อโครงการ และ งบตามแผน (บาท) (Read-only Info Box) */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 space-y-1">
                <div className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                  <FileText className="w-3 h-3 text-slate-400" />
                  <span>ข้อมูลเดิมจากแผนพัฒนาท้องถิ่น (พ.ศ. 2571 - 2575)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="sm:col-span-2">
                    <span className="text-[10px] text-slate-500 block">ชื่อโครงการ (ตามแผน):</span>
                    <span className="text-xs font-bold text-slate-900 leading-snug block line-clamp-2">
                      {approvalModalProject['ชื่อโครงการ']}
                    </span>
                    <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-2">
                      <span>แผนงาน: {approvalModalProject['แผนงาน'] || '-'}</span>
                      <span>•</span>
                      <span>หน่วยงาน: {approvalModalProject['หน่วยงานรับผิดชอบหลัก'] || '-'}</span>
                    </div>
                  </div>

                  <div className="sm:col-span-1 bg-white p-1.5 rounded border border-slate-200 text-right flex flex-col justify-center">
                    <span className="text-[10px] text-slate-500 block">งบตามแผน (ปี {targetYear}):</span>
                    <span className="text-xs sm:text-sm font-bold text-emerald-700 font-mono block">
                      ฿{formatMoneyNoDec(Number(approvalModalProject[`งบประมาณ ${targetYear}` as keyof Project]) || 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. ช่องกรอก/เลือกข้อมูล: ชื่อโครงการ (Editable Input) & วันที่อนุมัติ */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-0.5">
                    <label className="block text-[11px] font-bold text-slate-800">
                      ชื่อโครงการ (ตามเทศบัญญัติ) <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setFormProjectName(approvalModalProject['ชื่อโครงการ'])}
                      className="text-[10px] text-emerald-700 hover:text-emerald-800 underline cursor-pointer"
                    >
                      ใช้ชื่อตามแผน
                    </button>
                  </div>
                  <input
                    type="text"
                    value={formProjectName}
                    onChange={(e) => setFormProjectName(e.target.value)}
                    placeholder="ระบุชื่อโครงการจริงในเทศบัญญัติ..."
                    className="w-full h-[36px] bg-white border border-slate-300 rounded-lg px-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:ring-1.5 focus:ring-emerald-500 shadow-2xs"
                  />
                </div>

                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-bold text-slate-800 mb-0.5">
                    วันที่อนุมัติ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formApprovalDate}
                    onChange={(e) => setFormApprovalDate(e.target.value)}
                    className="w-full h-[36px] bg-white border border-slate-300 rounded-lg px-2.5 text-xs text-slate-900 font-mono focus:outline-none focus:ring-1.5 focus:ring-emerald-500 shadow-2xs cursor-pointer"
                  />
                </div>
              </div>

              {/* 3. โครงการที่ผ่านการอนุมัติ (e-LAAS) Dropdowns - Compact */}
              <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-lg p-2.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-bold text-emerald-950 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>โครงการที่ผ่านการอนุมัติ (e-LAAS)</span>
                  </div>
                  <span className="text-[9px] text-emerald-800 bg-emerald-100/90 px-1.5 py-0.5 rounded font-semibold">
                    เลือกสถานะความสอดคล้อง
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {/* Dropdown 1 */}
                  <div>
                    <label className="block text-[10px] font-medium text-slate-700 mb-0.5">
                      อนุมัติตามเทศบัญญัติงบประมาณรายจ่าย
                    </label>
                    <select
                      value={formOrdinance}
                      onChange={(e) => setFormOrdinance(e.target.value)}
                      className="w-full h-[32px] bg-white border border-slate-300 rounded-md px-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer shadow-2xs font-medium"
                    >
                      <option value="เลือก">-- เลือก --</option>
                      <option value="ใช่">ใช่ (อนุมัติตามเทศบัญญัติงบประมาณรายจ่าย)</option>
                      <option value="ไม่ใช่">ไม่ใช่</option>
                    </select>
                  </div>

                  {/* Dropdown 2 */}
                  <div>
                    <label className="block text-[10px] font-medium text-slate-700 mb-0.5">
                      อนุมัติจากเงินสะสม (จ่ายขาดเงินสะสม)
                    </label>
                    <select
                      value={formAccumulatedFund}
                      onChange={(e) => setFormAccumulatedFund(e.target.value)}
                      className="w-full h-[32px] bg-white border border-slate-300 rounded-md px-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer shadow-2xs font-medium"
                    >
                      <option value="เลือก">-- เลือก --</option>
                      <option value="ใช่">ใช่ (อนุมัติจากเงินสะสม)</option>
                      <option value="ไม่ใช่">ไม่ใช่</option>
                    </select>
                  </div>

                  {/* Dropdown 3 */}
                  <div>
                    <label className="block text-[10px] font-medium text-slate-700 mb-0.5">
                      อนุมัติจากโอนเพิ่ม/โอนลด/ตั้งจ่ายใหม่
                    </label>
                    <select
                      value={formTransferChange}
                      onChange={(e) => setFormTransferChange(e.target.value)}
                      className="w-full h-[32px] bg-white border border-slate-300 rounded-md px-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer shadow-2xs font-medium"
                    >
                      <option value="เลือก">-- เลือก --</option>
                      <option value="ใช่">ใช่ (โอนเพิ่ม/ลด/ตั้งจ่ายใหม่)</option>
                      <option value="ไม่ใช่">ไม่ใช่</option>
                    </select>
                  </div>

                  {/* Dropdown 4 */}
                  <div>
                    <label className="block text-[10px] font-medium text-slate-700 mb-0.5">
                      อนุมัติจาก อบจ. ขอนแก่น
                    </label>
                    <select
                      value={formPAOKhonKaen}
                      onChange={(e) => setFormPAOKhonKaen(e.target.value)}
                      className="w-full h-[32px] bg-white border border-slate-300 rounded-md px-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer shadow-2xs font-medium"
                    >
                      <option value="เลือก">-- เลือก --</option>
                      <option value="ใช่">ใช่ (เงินอุดหนุน อบจ. ขอนแก่น)</option>
                      <option value="ไม่ใช่">ไม่ใช่</option>
                    </select>
                  </div>

                  {/* Dropdown 5 */}
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-medium text-slate-700 mb-0.5">
                      อนุมัติจากงบประมาณสนับสนุนจากหน่วยงานอื่น
                    </label>
                    <select
                      value={formOtherAgency}
                      onChange={(e) => setFormOtherAgency(e.target.value)}
                      className="w-full h-[32px] bg-white border border-slate-300 rounded-md px-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer shadow-2xs font-medium"
                    >
                      <option value="เลือก">-- เลือก --</option>
                      <option value="ใช่">ใช่ (งบประมาณสนับสนุนจากหน่วยงานอื่น)</option>
                      <option value="ไม่ใช่">ไม่ใช่</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 4. แหล่งที่มาของงบประมาณ & จำนวนเงินที่อนุมัติ (รวมทุกแหล่ง) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* แหล่งที่มาของงบประมาณ (Dropdown) */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-800 mb-0.5">
                    แหล่งที่มาของงบประมาณ <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formBudgetSource}
                    onChange={(e) => setFormBudgetSource(e.target.value)}
                    className="w-full h-[36px] bg-white border border-slate-300 rounded-lg px-2.5 text-xs text-slate-900 font-semibold focus:outline-none focus:ring-1.5 focus:ring-emerald-500 cursor-pointer shadow-2xs"
                  >
                    {ELAAS_BUDGET_SOURCES.map((src) => (
                      <option key={src} value={src}>
                        {src}
                      </option>
                    ))}
                  </select>
                </div>

                {/* จำนวนเงินที่อนุมัติ (รวมทุกแหล่ง) (Input ตัวเลข) */}
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <label className="block text-[11px] font-bold text-slate-800">
                      จำนวนเงินที่อนุมัติ (บาท) <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const planned = Number(approvalModalProject[`งบประมาณ ${targetYear}` as keyof Project]) || 0;
                        if (planned > 0) setFormApprovedAmount(planned);
                      }}
                      className="text-[10px] text-emerald-700 hover:text-emerald-800 font-bold underline cursor-pointer"
                    >
                      ดึงงบตามแผน
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      value={formApprovedAmount}
                      onChange={(e) => setFormApprovedAmount(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="0.00"
                      className="w-full h-[36px] bg-white border border-slate-300 rounded-lg pl-2.5 pr-7 text-xs text-slate-900 font-bold font-mono focus:outline-none focus:ring-1.5 focus:ring-emerald-500 shadow-2xs"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none">
                      ฿
                    </span>
                  </div>
                </div>
              </div>

              {/* บันทึกอ้างอิง / มติ */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                  บันทึกการอ้างอิงแผน / มติสภาท้องถิ่น
                </label>
                <input
                  type="text"
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  placeholder="เช่น อนุมัติตามเทศบัญญัติงบประมาณรายจ่าย ประจำปี พ.ศ. ..."
                  className="w-full h-[34px] bg-white border border-slate-300 rounded-lg px-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 shadow-2xs"
                />
              </div>
            </div>

            {/* Modal Footer: [บันทึก] (สีเขียว) และ [กลับไป] (สีเทา) - Pinned to bottom */}
            <div className="bg-slate-50 px-4 py-2 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <div className="text-[10px] text-slate-500">
                * เมื่อบันทึกแล้ว สถานะจะปรับเป็น <strong className="text-emerald-700">"อนุมัติแล้ว"</strong>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setApprovalModalProject(null)}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition cursor-pointer shadow-2xs"
                >
                  กลับไป
                </button>

                <button
                  type="button"
                  onClick={handleSaveApprovalForm}
                  className="flex items-center gap-1 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs hover:shadow-xs transition cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>บันทึก</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 4: MODAL รายงานยอดงบประมาณคงเหลือ (เมื่อกดปุ่มรายงาน)                 */}
      {/* ========================================================================= */}
      {isBalanceReportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsBalanceReportOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden flex flex-col my-auto max-h-[92vh]">
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Printer className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="text-base font-bold leading-tight">
                    รายงานสรุปยอดงบประมาณคงเหลือและการจัดสรรงบประมาณ
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {ORG_NAME} ประจำปีงบประมาณ พ.ศ. {targetYear}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>พิมพ์รายงาน</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsBalanceReportOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-500 font-semibold block">ยอดงบประมาณตามแผนทั้งหมด</span>
                  <span className="text-base font-bold text-slate-900 font-mono block mt-1">
                    ฿{formatMoneyNoDec(overallStats.totalPlanned)}
                  </span>
                </div>
                <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                  <span className="text-emerald-700 font-semibold block">ยอดงบประมาณที่อนุมัติแล้ว</span>
                  <span className="text-base font-bold text-emerald-800 font-mono block mt-1">
                    ฿{formatMoneyNoDec(overallStats.totalApproved)}
                  </span>
                </div>
                <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-200">
                  <span className="text-indigo-700 font-semibold block">ยอดงบประมาณคงเหลือที่ยังไม่อนุมัติ</span>
                  <span className="text-base font-bold text-indigo-900 font-mono block mt-1">
                    ฿{formatMoneyNoDec(overallStats.totalBalance)}
                  </span>
                </div>
              </div>

              {/* Table Grouped by Strategy */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                      <th className="py-2 px-3 w-12 text-center">ที่</th>
                      <th className="py-2 px-3">ยุทธศาสตร์ / ประเด็นการพัฒนา</th>
                      <th className="py-2 px-3 text-center w-24">โครงการ</th>
                      <th className="py-2 px-3 text-right w-32">งบตามแผน (บาท)</th>
                      <th className="py-2 px-3 text-right w-32 text-emerald-800">อนุมัติแล้ว (บาท)</th>
                      <th className="py-2 px-3 text-right w-32 text-indigo-800">คงเหลือ (บาท)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {groupedProjects.map((grp, i) => (
                      <tr key={grp.strategyName} className="hover:bg-slate-50">
                        <td className="py-2 px-3 text-center font-mono">{i + 1}</td>
                        <td className="py-2 px-3 font-semibold text-slate-800">{grp.strategyName}</td>
                        <td className="py-2 px-3 text-center font-mono">{grp.items.length}</td>
                        <td className="py-2 px-3 text-right font-mono font-semibold text-slate-700">
                          {formatMoneyNoDec(grp.totalPlanned)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-emerald-700">
                          {formatMoneyNoDec(grp.totalApproved)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-indigo-700">
                          {formatMoneyNoDec(grp.totalBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-100 font-bold text-slate-900 border-t border-slate-300">
                      <td colSpan={2} className="py-2.5 px-3 text-right">รวมทั้งสิ้น</td>
                      <td className="py-2.5 px-3 text-center font-mono">{overallStats.totalCount}</td>
                      <td className="py-2.5 px-3 text-right font-mono">฿{formatMoneyNoDec(overallStats.totalPlanned)}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-emerald-800">฿{formatMoneyNoDec(overallStats.totalApproved)}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-indigo-800">฿{formatMoneyNoDec(overallStats.totalBalance)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="bg-slate-100 px-5 py-3 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setIsBalanceReportOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-300 hover:bg-slate-400 text-slate-800 font-bold text-xs transition cursor-pointer"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
