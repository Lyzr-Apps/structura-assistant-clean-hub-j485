'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Switch } from '@/components/ui/switch'
import {
  RiSearchLine,
  RiDashboardLine,
  RiAddLine,
  RiFileTextLine,
  RiPlayLine,
  RiDownloadLine,
  RiArrowLeftLine,
  RiTimeLine,
  RiBookLine,
  RiBuilding2Line,
  RiLoader4Line,
  RiCheckLine,
  RiCloseLine,
  RiErrorWarningLine,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiExternalLinkLine,
  RiFlaskLine,
  RiFileList3Line,
  RiBookmarkLine,
  RiUser3Line,
  RiLightbulbLine,
  RiShieldLine,
  RiBarChartLine
} from 'react-icons/ri'

// --- Types ---

interface DataSource {
  category: string
  sources: string[]
}

interface ComparisonValue {
  option: string
  value: string
  rating: string
}

interface ComparisonCriterion {
  criterion_name: string
  values: ComparisonValue[]
}

interface ComparisonTable {
  options: string[]
  criteria: ComparisonCriterion[]
}

interface DetailedAnalysis {
  section_title: string
  content: string
  key_data_points: string[]
}

interface AlternativeScenario {
  scenario: string
  recommended_option: string
}

interface Recommendations {
  primary_recommendation: string
  rationale: string
  alternative_scenarios: AlternativeScenario[]
}

interface Reference {
  number: number
  citation: string
  url: string
}

interface ResearchReport {
  report_title: string
  executive_summary: string
  data_sources: DataSource[]
  comparison_table: ComparisonTable
  detailed_analysis: DetailedAnalysis[]
  recommendations: Recommendations
  references: Reference[]
}

interface SavedSession {
  id: string
  title: string
  query: string
  focusAreas: string[]
  date: string
  report: ResearchReport
  pdfUrl?: string
}

// --- Constants ---

const MANAGER_AGENT_ID = '69995898cfb4f05aa49ea8ba'

const AGENTS = [
  { id: '69995898cfb4f05aa49ea8ba', name: 'Research Coordinator', purpose: 'Orchestrates the research workflow and aggregates results' },
  { id: '6999586afc4ac560ff186445', name: 'Technical Research Agent', purpose: 'Searches building codes, material specs, and academic papers' },
  { id: '6999586adb37e68c87a52d2e', name: 'Structural Analysis Agent', purpose: 'Performs comparative structural analysis across criteria' },
  { id: '69995881711ecaca449d0624', name: 'Report Generation Agent', purpose: 'Compiles findings into professional PDF reports' },
]

const FOCUS_AREAS = [
  { label: 'Building Codes', icon: RiBuilding2Line },
  { label: 'Material Specs', icon: RiFlaskLine },
  { label: 'Load Analysis', icon: RiBarChartLine },
  { label: 'Case Studies', icon: RiBookLine },
  { label: 'Academic Research', icon: RiFileList3Line },
  { label: 'Manufacturer Data', icon: RiShieldLine },
]

const LOADING_PHASES = [
  'Researching technical data...',
  'Analyzing structural options...',
  'Generating comparative report...',
]

// --- Sample Data ---

const SAMPLE_SESSIONS: SavedSession[] = [
  {
    id: 'sample-1',
    title: 'Steel vs Concrete for High-Rise Foundations',
    query: 'Compare steel and reinforced concrete for high-rise building foundations in seismic zone 4',
    focusAreas: ['Building Codes', 'Material Specs', 'Load Analysis'],
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    report: {
      report_title: 'Steel vs Reinforced Concrete for High-Rise Foundations in Seismic Zone 4',
      executive_summary: 'This comparative analysis evaluates steel and reinforced concrete as primary structural materials for high-rise building foundations in Seismic Zone 4. Our research indicates that reinforced concrete offers superior seismic performance for foundations due to its mass, damping characteristics, and proven track record in high seismic regions. Steel foundations, while lighter and faster to construct, require more complex connection detailing for seismic compliance. The cost differential is approximately 15-20% higher for steel solutions when accounting for fireproofing and connection requirements.',
      data_sources: [
        { category: 'Building Codes', sources: ['ASCE 7-22 Minimum Design Loads', 'ACI 318-19 Building Code Requirements for Structural Concrete', 'AISC 341-22 Seismic Provisions'] },
        { category: 'Academic Research', sources: ['Journal of Structural Engineering Vol. 148 - Seismic Foundation Analysis', 'Earthquake Engineering & Structural Dynamics - Comparative Study 2023'] },
        { category: 'Case Studies', sources: ['Salesforce Tower San Francisco - Concrete Foundation Design', 'One World Trade Center - Steel-Concrete Hybrid Approach'] },
      ],
      comparison_table: {
        options: ['Reinforced Concrete', 'Structural Steel', 'Steel-Concrete Hybrid'],
        criteria: [
          {
            criterion_name: 'Seismic Performance',
            values: [
              { option: 'Reinforced Concrete', value: 'High damping ratio, excellent energy dissipation', rating: 'Excellent' },
              { option: 'Structural Steel', value: 'Ductile but requires special moment frames', rating: 'Good' },
              { option: 'Steel-Concrete Hybrid', value: 'Best of both - steel ductility with concrete mass', rating: 'Excellent' },
            ],
          },
          {
            criterion_name: 'Cost per Square Foot',
            values: [
              { option: 'Reinforced Concrete', value: '$45-65/sq ft installed', rating: 'Good' },
              { option: 'Structural Steel', value: '$60-85/sq ft with fireproofing', rating: 'Fair' },
              { option: 'Steel-Concrete Hybrid', value: '$55-75/sq ft', rating: 'Good' },
            ],
          },
          {
            criterion_name: 'Construction Speed',
            values: [
              { option: 'Reinforced Concrete', value: '14-18 days per floor', rating: 'Fair' },
              { option: 'Structural Steel', value: '5-7 days per floor', rating: 'Excellent' },
              { option: 'Steel-Concrete Hybrid', value: '8-12 days per floor', rating: 'Good' },
            ],
          },
          {
            criterion_name: 'Code Compliance (Zone 4)',
            values: [
              { option: 'Reinforced Concrete', value: 'Fully compliant per ACI 318-19 Ch. 18', rating: 'Excellent' },
              { option: 'Structural Steel', value: 'Compliant with AISC 341-22 special provisions', rating: 'Good' },
              { option: 'Steel-Concrete Hybrid', value: 'Compliant, requires dual-system design review', rating: 'Good' },
            ],
          },
        ],
      },
      detailed_analysis: [
        {
          section_title: 'Seismic Response Analysis',
          content: 'The seismic performance of foundation systems in Zone 4 is governed primarily by ASCE 7-22 requirements for Seismic Design Category D through F structures. Reinforced concrete foundations benefit from inherent mass that increases the fundamental period of the structure, typically reducing seismic demand. The energy dissipation capacity of properly detailed concrete sections exceeds 5% critical damping, compared to 2-3% for steel systems.\n\nSteel foundations offer superior ductility ratios but require complex connection detailing including reduced beam sections (RBS) and bolted end plates to achieve the required story drift limits of 2% per ASCE 7-22 Table 12.12-1.',
          key_data_points: [
            'Concrete damping ratio: 5-7% vs Steel: 2-3%',
            'Maximum story drift limit: 2% for both systems',
            'Steel RBS connections reduce moment capacity by 30-40% at connection',
            'Concrete shear wall systems achieve R=6 response modification factor',
          ],
        },
        {
          section_title: 'Cost-Benefit Analysis',
          content: 'A comprehensive lifecycle cost analysis over 50 years reveals that while initial construction costs favor reinforced concrete by 15-20%, the maintenance and inspection costs for steel systems in seismic zones add an additional 8-12% to total ownership cost. Steel systems require periodic inspection of moment connections and fireproofing integrity, while concrete systems generally require less ongoing structural maintenance.\n\nHowever, steel construction offers significant schedule advantages, potentially reducing financing costs by 10-15% due to faster occupancy timelines.',
          key_data_points: [
            'Initial cost advantage: Concrete 15-20% lower',
            'Lifecycle maintenance: Steel 8-12% higher over 50 years',
            'Schedule savings with steel: 3-6 months on 40-story building',
            'Financing cost reduction with steel: 10-15%',
          ],
        },
      ],
      recommendations: {
        primary_recommendation: 'Reinforced Concrete foundation system with steel-concrete composite deck for upper floors',
        rationale: 'For Seismic Zone 4 high-rise construction, reinforced concrete foundations provide the optimal combination of seismic performance, code compliance simplicity, and lifecycle cost. The hybrid approach of concrete below-grade and composite decking above captures the speed advantages of steel construction while maintaining the seismic integrity of concrete foundations.',
        alternative_scenarios: [
          { scenario: 'If construction schedule is the primary constraint', recommended_option: 'Steel-Concrete Hybrid System' },
          { scenario: 'If the building is under 20 stories with moderate seismic demand', recommended_option: 'Structural Steel with special moment frames' },
          { scenario: 'If soil conditions require deep foundations', recommended_option: 'Reinforced Concrete drilled shafts with grade beams' },
        ],
      },
      references: [
        { number: 1, citation: 'ASCE/SEI 7-22: Minimum Design Loads and Associated Criteria', url: 'https://www.asce.org/asce-7' },
        { number: 2, citation: 'ACI 318-19: Building Code Requirements for Structural Concrete', url: 'https://www.concrete.org/store/productdetail.aspx?ItemID=318U19' },
        { number: 3, citation: 'AISC 341-22: Seismic Provisions for Structural Steel Buildings', url: 'https://www.aisc.org/341' },
        { number: 4, citation: 'Park, R. & Paulay, T. Reinforced Concrete Structures, Wiley 2022 Edition', url: 'https://www.wiley.com' },
      ],
    },
  },
  {
    id: 'sample-2',
    title: 'Cross-Laminated Timber for Mid-Rise Construction',
    query: 'Evaluate cross-laminated timber (CLT) feasibility for 8-story residential buildings',
    focusAreas: ['Material Specs', 'Case Studies', 'Building Codes'],
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    report: {
      report_title: 'CLT Feasibility for Mid-Rise Residential Construction',
      executive_summary: 'Cross-laminated timber (CLT) is increasingly viable for mid-rise residential buildings up to 18 stories following 2021 IBC code changes. For 8-story applications, CLT offers 25% faster construction, 30% lower carbon footprint, and comparable structural performance to concrete when properly designed for fire and acoustic requirements.',
      data_sources: [
        { category: 'Building Codes', sources: ['2021 IBC Type IV-B Tall Mass Timber provisions', 'NDS-2024 National Design Specification for Wood'] },
        { category: 'Case Studies', sources: ['Brock Commons Tallwood House - 18-story CLT hybrid, Vancouver', 'Mjostaarnet - 18-story timber building, Norway'] },
      ],
      comparison_table: {
        options: ['CLT System', 'Concrete Frame', 'Steel Frame'],
        criteria: [
          {
            criterion_name: 'Carbon Footprint',
            values: [
              { option: 'CLT System', value: '45% lower embodied carbon', rating: 'Excellent' },
              { option: 'Concrete Frame', value: 'Baseline carbon intensity', rating: 'Fair' },
              { option: 'Steel Frame', value: '20% lower than concrete', rating: 'Good' },
            ],
          },
          {
            criterion_name: 'Fire Resistance',
            values: [
              { option: 'CLT System', value: '2-hour rating with charring layer design', rating: 'Good' },
              { option: 'Concrete Frame', value: '3-hour inherent rating', rating: 'Excellent' },
              { option: 'Steel Frame', value: '2-hour with spray fireproofing', rating: 'Good' },
            ],
          },
        ],
      },
      detailed_analysis: [
        {
          section_title: 'Structural Performance of CLT',
          content: 'CLT panels achieve excellent in-plane and out-of-plane load resistance. For 8-story buildings, typical panel thicknesses of 175-245mm provide adequate gravity load capacity. Lateral systems typically employ CLT shear walls with hold-downs and steel connectors at panel joints.',
          key_data_points: [
            'Panel thickness for 8-story: 175-245mm',
            'Char rate: 0.65mm/min per Eurocode 5',
            'Assembly speed: 1 floor per 4-5 days',
          ],
        },
      ],
      recommendations: {
        primary_recommendation: 'CLT with concrete podium for the first two floors',
        rationale: 'The hybrid CLT-concrete approach addresses fire egress requirements for the lower floors while leveraging CLT benefits for the residential upper floors, reducing overall construction time by 25%.',
        alternative_scenarios: [
          { scenario: 'Full timber construction desired', recommended_option: 'CLT with glulam columns and concrete core' },
        ],
      },
      references: [
        { number: 1, citation: '2021 International Building Code - Type IV-B provisions', url: 'https://www.iccsafe.org' },
        { number: 2, citation: 'FPInnovations CLT Handbook 2019', url: 'https://www.fpinnovations.ca' },
      ],
    },
  },
  {
    id: 'sample-3',
    title: 'Wind Load Analysis for Coastal High-Rise',
    query: 'Analyze wind load requirements for 30-story coastal building in hurricane zone',
    focusAreas: ['Load Analysis', 'Building Codes', 'Academic Research'],
    date: new Date(Date.now() - 86400000 * 8).toISOString(),
    report: {
      report_title: 'Wind Load Analysis for 30-Story Coastal High-Rise in Hurricane Zone',
      executive_summary: 'This analysis evaluates wind load design requirements for a 30-story building in ASCE 7-22 Wind Speed Zone with basic wind speed of 170 mph (3-second gust). The analysis identifies the optimal lateral force-resisting system and cladding specifications to meet both strength and serviceability requirements under hurricane-force winds.',
      data_sources: [
        { category: 'Building Codes', sources: ['ASCE 7-22 Chapter 26-31 Wind Loads', 'Florida Building Code 7th Edition'] },
      ],
      comparison_table: {
        options: ['Concrete Core + Outrigger', 'Diagrid Steel', 'Bundled Tube'],
        criteria: [
          {
            criterion_name: 'Wind Drift Control',
            values: [
              { option: 'Concrete Core + Outrigger', value: 'H/500 drift ratio achievable', rating: 'Excellent' },
              { option: 'Diagrid Steel', value: 'H/450 with optimized geometry', rating: 'Good' },
              { option: 'Bundled Tube', value: 'H/400 requires additional stiffening', rating: 'Fair' },
            ],
          },
        ],
      },
      detailed_analysis: [
        {
          section_title: 'Wind Speed and Pressure Analysis',
          content: 'For Risk Category III structures in coastal regions, ASCE 7-22 requires design wind speeds of 170 mph (3-second gust at 33 ft). At 30 stories (approximately 360 ft), the velocity pressure increases to approximately 85 psf considering exposure category D and topographic factors.',
          key_data_points: ['Design wind speed: 170 mph', 'Velocity pressure at roof: 85 psf', 'Required drift limit: H/500'],
        },
      ],
      recommendations: {
        primary_recommendation: 'Concrete core with steel outrigger system at mechanical floors',
        rationale: 'The concrete core provides optimal torsional stiffness while outriggers at floors 15 and 25 engage perimeter columns to reduce overturning moments by approximately 40%.',
        alternative_scenarios: [
          { scenario: 'If architectural flexibility is prioritized', recommended_option: 'Diagrid steel with tuned mass damper' },
        ],
      },
      references: [
        { number: 1, citation: 'ASCE/SEI 7-22 Wind Load Provisions Chapters 26-31', url: 'https://www.asce.org/asce-7' },
      ],
    },
  },
]

// --- Helpers ---

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getRatingColor(rating: string): string {
  const r = (rating ?? '').toLowerCase()
  if (r === 'excellent') return 'bg-emerald-100 text-emerald-800 border-emerald-200'
  if (r === 'good') return 'bg-sky-100 text-sky-800 border-sky-200'
  if (r === 'fair') return 'bg-amber-100 text-amber-800 border-amber-200'
  if (r === 'poor') return 'bg-red-100 text-red-800 border-red-200'
  return 'bg-gray-100 text-gray-700 border-gray-200'
}

function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString)
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return dateString ?? ''
  }
}

function generateId(): string {
  return 'session-' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
}

// --- Sub Components ---

function ResearchInputForm({
  query,
  setQuery,
  focusAreas,
  toggleFocusArea,
  onSubmit,
  loading,
  compact,
}: {
  query: string
  setQuery: (v: string) => void
  focusAreas: string[]
  toggleFocusArea: (label: string) => void
  onSubmit: () => void
  loading: boolean
  compact?: boolean
}) {
  return (
    <Card className={compact ? 'border-border/50 backdrop-blur-[16px] bg-white/75 shadow-md rounded-[0.875rem]' : 'border-border/50 backdrop-blur-[16px] bg-white/75 shadow-lg rounded-[0.875rem]'}>
      <CardContent className={compact ? 'p-5' : 'p-8'}>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
              <Input
                placeholder="Enter your structural research question..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !loading && query.trim()) onSubmit() }}
                className="pl-11 h-12 text-base bg-background/80 border-border/60 rounded-[0.875rem]"
                disabled={loading}
              />
            </div>
            <Button
              onClick={onSubmit}
              disabled={loading || !query.trim()}
              className="h-12 px-6 rounded-[0.875rem] gap-2 font-medium"
            >
              {loading ? (
                <RiLoader4Line className="h-4 w-4 animate-spin" />
              ) : (
                <RiPlayLine className="h-4 w-4" />
              )}
              {loading ? 'Running...' : 'Run Research'}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {FOCUS_AREAS.map((area) => {
              const active = focusAreas.includes(area.label)
              const Icon = area.icon
              return (
                <button
                  key={area.label}
                  onClick={() => toggleFocusArea(area.label)}
                  disabled={loading}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border ${active ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'bg-muted/50 text-muted-foreground border-border/50 hover:bg-muted hover:border-border'}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {area.label}
                </button>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function LoadingView({ phase }: { phase: number }) {
  const progress = Math.min(((phase + 1) / LOADING_PHASES.length) * 100, 95)
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-8">
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
          <RiLoader4Line className="h-10 w-10 text-primary animate-spin" />
        </div>
      </div>
      <div className="text-center space-y-2 max-w-md">
        <h3 className="text-lg font-semibold text-foreground">Processing Your Research</h3>
        <p className="text-sm text-muted-foreground">{LOADING_PHASES[phase] ?? LOADING_PHASES[0]}</p>
      </div>
      <div className="w-80 space-y-3">
        <Progress value={progress} className="h-2" />
        <div className="space-y-2">
          {LOADING_PHASES.map((label, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              {i < phase ? (
                <RiCheckLine className="h-4 w-4 text-emerald-500 flex-shrink-0" />
              ) : i === phase ? (
                <RiLoader4Line className="h-4 w-4 text-primary animate-spin flex-shrink-0" />
              ) : (
                <div className="h-4 w-4 rounded-full border border-border flex-shrink-0" />
              )}
              <span className={i <= phase ? 'text-foreground font-medium' : 'text-muted-foreground'}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SessionCard({
  session,
  onClick,
}: {
  session: SavedSession
  onClick: () => void
}) {
  return (
    <Card
      className="border-border/50 backdrop-blur-[16px] bg-white/75 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group rounded-[0.875rem]"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold line-clamp-2 group-hover:text-primary transition-colors">{session.title}</CardTitle>
        <CardDescription className="flex items-center gap-1 text-xs">
          <RiTimeLine className="h-3.5 w-3.5" />
          {formatDate(session.date)}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <p className="text-xs text-muted-foreground line-clamp-2">{session.report?.executive_summary ?? ''}</p>
        <div className="flex flex-wrap gap-1">
          {Array.isArray(session.focusAreas) && session.focusAreas.slice(0, 3).map((area) => (
            <Badge key={area} variant="secondary" className="text-[10px] px-1.5 py-0">{area}</Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function CollapsibleSection({
  title,
  icon,
  defaultOpen,
  children,
}: {
  title: string
  icon: React.ReactNode
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen ?? false)
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <button className="flex items-center justify-between w-full px-5 py-4 rounded-[0.875rem] bg-card hover:bg-muted/50 transition-colors border border-border/40 group">
          <div className="flex items-center gap-3">
            {icon}
            <span className="font-semibold text-sm text-foreground">{title}</span>
          </div>
          {open ? <RiArrowUpSLine className="h-5 w-5 text-muted-foreground" /> : <RiArrowDownSLine className="h-5 w-5 text-muted-foreground" />}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="pt-3 px-1">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function ReportView({
  report,
  pdfUrl,
  onBack,
  reportDate,
}: {
  report: ResearchReport
  pdfUrl?: string
  onBack: () => void
  reportDate?: string
}) {
  const options = Array.isArray(report?.comparison_table?.options) ? report.comparison_table.options : []
  const criteria = Array.isArray(report?.comparison_table?.criteria) ? report.comparison_table.criteria : []
  const dataSources = Array.isArray(report?.data_sources) ? report.data_sources : []
  const analyses = Array.isArray(report?.detailed_analysis) ? report.detailed_analysis : []
  const altScenarios = Array.isArray(report?.recommendations?.alternative_scenarios) ? report.recommendations.alternative_scenarios : []
  const references = Array.isArray(report?.references) ? report.references : []

  return (
    <div className="space-y-6">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 backdrop-blur-[16px] bg-white/80 border-b border-border/40 -mx-6 px-6 py-4 flex items-center justify-between rounded-b-[0.875rem]">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <RiArrowLeftLine className="h-4 w-4" />
            Back
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <div>
            <h2 className="text-base font-semibold text-foreground line-clamp-1">{report?.report_title ?? 'Research Report'}</h2>
            {reportDate && <p className="text-xs text-muted-foreground">{formatDate(reportDate)}</p>}
          </div>
        </div>
        {pdfUrl && (
          <Button size="sm" className="gap-2 rounded-[0.875rem]" onClick={() => window.open(pdfUrl, '_blank')}>
            <RiDownloadLine className="h-4 w-4" />
            Download PDF
          </Button>
        )}
      </div>

      {/* Executive Summary */}
      <Card className="border-border/50 backdrop-blur-[16px] bg-white/75 shadow-sm rounded-[0.875rem] border-l-4 border-l-primary">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <RiLightbulbLine className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Executive Summary</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground leading-relaxed">
            {renderMarkdown(report?.executive_summary ?? '')}
          </div>
        </CardContent>
      </Card>

      {/* Data Sources */}
      {dataSources.length > 0 && (
        <CollapsibleSection title="Data Sources Found" icon={<RiBookLine className="h-5 w-5 text-primary" />} defaultOpen>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {dataSources.map((ds, i) => (
              <Card key={i} className="border-border/30 bg-muted/30 rounded-[0.875rem]">
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-xs font-semibold text-primary uppercase tracking-wide">{ds?.category ?? 'Source'}</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 pt-0">
                  <ul className="space-y-1">
                    {Array.isArray(ds?.sources) && ds.sources.map((src, j) => (
                      <li key={j} className="text-xs text-muted-foreground flex items-start gap-1.5">
                        <RiCheckLine className="h-3 w-3 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span>{src}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </CollapsibleSection>
      )}

      {/* Comparison Table */}
      {options.length > 0 && criteria.length > 0 && (
        <CollapsibleSection title="Side-by-Side Comparison" icon={<RiBarChartLine className="h-5 w-5 text-primary" />} defaultOpen>
          <Card className="border-border/30 bg-white/50 rounded-[0.875rem] overflow-hidden">
            <ScrollArea className="w-full">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="font-semibold text-xs w-40 text-foreground">Criteria</TableHead>
                    {options.map((opt, i) => (
                      <TableHead key={i} className="font-semibold text-xs text-foreground text-center min-w-[180px]">{opt}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {criteria.map((crit, rowIdx) => {
                    const values = Array.isArray(crit?.values) ? crit.values : []
                    return (
                      <TableRow key={rowIdx} className={rowIdx % 2 === 0 ? 'bg-background' : 'bg-muted/20'}>
                        <TableCell className="font-medium text-xs text-foreground">{crit?.criterion_name ?? ''}</TableCell>
                        {options.map((opt, colIdx) => {
                          const val = values.find((v) => v?.option === opt)
                          return (
                            <TableCell key={colIdx} className="text-center">
                              <div className="space-y-1.5">
                                <p className="text-xs text-muted-foreground">{val?.value ?? '-'}</p>
                                {val?.rating && (
                                  <Badge variant="outline" className={`text-[10px] px-2 py-0 ${getRatingColor(val.rating)}`}>
                                    {val.rating}
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                          )
                        })}
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </CollapsibleSection>
      )}

      {/* Detailed Analysis */}
      {analyses.length > 0 && (
        <CollapsibleSection title="Detailed Analysis" icon={<RiFlaskLine className="h-5 w-5 text-primary" />} defaultOpen>
          <div className="space-y-4">
            {analyses.map((section, i) => {
              const points = Array.isArray(section?.key_data_points) ? section.key_data_points : []
              return (
                <Card key={i} className="border-border/30 bg-white/50 rounded-[0.875rem]">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold">{section?.section_title ?? `Section ${i + 1}`}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-sm text-muted-foreground leading-relaxed">
                      {renderMarkdown(section?.content ?? '')}
                    </div>
                    {points.length > 0 && (
                      <div className="bg-muted/40 rounded-lg p-3 space-y-1.5">
                        <p className="text-xs font-semibold text-foreground mb-2">Key Data Points</p>
                        {points.map((pt, j) => (
                          <div key={j} className="flex items-start gap-2 text-xs text-muted-foreground">
                            <RiCheckLine className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                            <span>{pt}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CollapsibleSection>
      )}

      {/* Recommendations */}
      {report?.recommendations && (report.recommendations?.primary_recommendation || report.recommendations?.rationale) && (
        <CollapsibleSection title="Recommendations" icon={<RiLightbulbLine className="h-5 w-5 text-primary" />} defaultOpen>
          <Card className="border-border/50 bg-white/60 rounded-[0.875rem] border-l-4 border-l-emerald-500">
            <CardContent className="p-5 space-y-4">
              {report.recommendations?.primary_recommendation && (
                <div>
                  <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-1">Primary Recommendation</p>
                  <p className="text-sm font-semibold text-foreground">{report.recommendations.primary_recommendation}</p>
                </div>
              )}
              {report.recommendations?.rationale && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Rationale</p>
                    <div className="text-sm text-muted-foreground leading-relaxed">
                      {renderMarkdown(report.recommendations.rationale)}
                    </div>
                  </div>
                </>
              )}
              {altScenarios.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Alternative Scenarios</p>
                    <div className="space-y-2">
                      {altScenarios.map((alt, i) => (
                        <div key={i} className="flex items-start gap-3 bg-muted/30 rounded-lg p-3">
                          <Badge variant="outline" className="text-[10px] flex-shrink-0 mt-0.5">{i + 1}</Badge>
                          <div>
                            <p className="text-xs text-muted-foreground">{alt?.scenario ?? ''}</p>
                            <p className="text-xs font-semibold text-foreground mt-0.5">{alt?.recommended_option ?? ''}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </CollapsibleSection>
      )}

      {/* References */}
      {references.length > 0 && (
        <CollapsibleSection title="References" icon={<RiBookmarkLine className="h-5 w-5 text-primary" />}>
          <Card className="border-border/30 bg-white/50 rounded-[0.875rem]">
            <CardContent className="p-4 space-y-2">
              {references.map((ref, i) => (
                <div key={i} className="flex items-start gap-3 text-xs">
                  <Badge variant="outline" className="text-[10px] flex-shrink-0 font-mono">{ref?.number ?? i + 1}</Badge>
                  <span className="text-muted-foreground flex-1">{ref?.citation ?? ''}</span>
                  {ref?.url && ref.url !== 'sample string' && (
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline inline-flex items-center gap-1 flex-shrink-0"
                    >
                      <RiExternalLinkLine className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </CollapsibleSection>
      )}
    </div>
  )
}

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className="border-border/30 bg-white/50 rounded-[0.875rem]">
      <CardHeader className="py-3 px-4">
        <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Agent Network</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3 pt-0 space-y-1.5">
        {AGENTS.map((agent) => {
          const isActive = activeAgentId === agent.id
          return (
            <div key={agent.id} className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${isActive ? 'bg-primary/10' : ''}`}>
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${isActive ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30'}`} />
              <div className="min-w-0 flex-1">
                <p className={`truncate font-medium ${isActive ? 'text-primary' : 'text-foreground'}`}>{agent.name}</p>
                <p className="truncate text-[10px] text-muted-foreground">{agent.purpose}</p>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

// --- ErrorBoundary ---

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <RiErrorWarningLine className="h-10 w-10 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Main Page ---

export default function Page() {
  const [activeView, setActiveView] = useState<'dashboard' | 'new-research' | 'saved-reports' | 'report'>('dashboard')
  const [savedSessions, setSavedSessions] = useState<SavedSession[]>([])
  const [currentReport, setCurrentReport] = useState<SavedSession | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [focusAreas, setFocusAreas] = useState<string[]>([])
  const [loadingPhase, setLoadingPhase] = useState(0)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sampleDataOn, setSampleDataOn] = useState(false)

  // Load sessions from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('structassist_sessions')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setSavedSessions(parsed)
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Save sessions to localStorage
  const persistSessions = useCallback((sessions: SavedSession[]) => {
    setSavedSessions(sessions)
    try {
      localStorage.setItem('structassist_sessions', JSON.stringify(sessions))
    } catch {
      // ignore quota errors
    }
  }, [])

  const toggleFocusArea = useCallback((label: string) => {
    setFocusAreas((prev) =>
      prev.includes(label) ? prev.filter((a) => a !== label) : [...prev, label]
    )
  }, [])

  const handleResearch = useCallback(async () => {
    if (!query.trim() || loading) return

    setLoading(true)
    setError(null)
    setLoadingPhase(0)
    setActiveView('dashboard')
    setActiveAgentId(MANAGER_AGENT_ID)

    // Progress simulation
    const phaseInterval = setInterval(() => {
      setLoadingPhase((prev) => {
        if (prev < LOADING_PHASES.length - 1) return prev + 1
        return prev
      })
    }, 8000)

    try {
      const message = focusAreas.length > 0
        ? `${query.trim()}\n\nFocus areas: ${focusAreas.join(', ')}`
        : query.trim()

      const result = await callAIAgent(message, MANAGER_AGENT_ID)

      clearInterval(phaseInterval)
      setActiveAgentId(null)

      if (result.success) {
        let parsed = result?.response?.result
        if (typeof parsed === 'string' || (parsed && typeof parsed === 'object')) {
          parsed = parseLLMJson(parsed)
        }

        // Check for PDF artifacts
        const artifactFiles = result?.module_outputs?.artifact_files
        let pdfUrl: string | undefined
        if (Array.isArray(artifactFiles) && artifactFiles.length > 0) {
          pdfUrl = artifactFiles[0]?.file_url
        }

        const reportData: ResearchReport = {
          report_title: parsed?.report_title ?? query.trim(),
          executive_summary: parsed?.executive_summary ?? '',
          data_sources: Array.isArray(parsed?.data_sources) ? parsed.data_sources : [],
          comparison_table: {
            options: Array.isArray(parsed?.comparison_table?.options) ? parsed.comparison_table.options : [],
            criteria: Array.isArray(parsed?.comparison_table?.criteria) ? parsed.comparison_table.criteria : [],
          },
          detailed_analysis: Array.isArray(parsed?.detailed_analysis) ? parsed.detailed_analysis : [],
          recommendations: {
            primary_recommendation: parsed?.recommendations?.primary_recommendation ?? '',
            rationale: parsed?.recommendations?.rationale ?? '',
            alternative_scenarios: Array.isArray(parsed?.recommendations?.alternative_scenarios) ? parsed.recommendations.alternative_scenarios : [],
          },
          references: Array.isArray(parsed?.references) ? parsed.references : [],
        }

        const session: SavedSession = {
          id: generateId(),
          title: reportData.report_title,
          query: query.trim(),
          focusAreas: [...focusAreas],
          date: new Date().toISOString(),
          report: reportData,
          pdfUrl,
        }

        const updated = [session, ...savedSessions]
        persistSessions(updated)
        setCurrentReport(session)
        setActiveView('report')
        setQuery('')
        setFocusAreas([])
      } else {
        setError(result?.error ?? result?.response?.message ?? 'Research request failed. Please try again.')
      }
    } catch (err) {
      clearInterval(phaseInterval)
      setActiveAgentId(null)
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setLoadingPhase(0)
    }
  }, [query, focusAreas, loading, savedSessions, persistSessions])

  const viewSession = useCallback((session: SavedSession) => {
    setCurrentReport(session)
    setActiveView('report')
  }, [])

  const displaySessions = sampleDataOn
    ? [...savedSessions, ...SAMPLE_SESSIONS.filter((s) => !savedSessions.some((ss) => ss.id === s.id))]
    : savedSessions

  // Navigation items
  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: RiDashboardLine },
    { id: 'new-research' as const, label: 'New Research', icon: RiAddLine },
    { id: 'saved-reports' as const, label: 'Saved Reports', icon: RiFileTextLine },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-[hsl(210,20%,97%)] via-[hsl(220,25%,95%)] to-[hsl(230,15%,97%)] text-foreground flex">
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0 h-screen sticky top-0 border-r border-border/40 backdrop-blur-[16px] bg-white/75 flex flex-col">
          {/* Logo */}
          <div className="px-5 py-5 border-b border-border/30">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[0.625rem] bg-primary flex items-center justify-center">
                <RiSearchLine className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-base font-semibold text-foreground tracking-tight">StructAssist</h1>
                <p className="text-[10px] text-muted-foreground">Structural Research AI</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = activeView === item.id || (item.id === 'dashboard' && activeView === 'report')
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'dashboard') {
                      setCurrentReport(null)
                    }
                    setActiveView(item.id)
                    setError(null)
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[0.625rem] text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'}`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* Agent Status */}
          <div className="px-3 pb-4">
            <AgentStatusPanel activeAgentId={activeAgentId} />
          </div>

          {/* Sample Data Toggle */}
          <div className="px-5 py-3 border-t border-border/30 flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-medium">Sample Data</span>
            <Switch checked={sampleDataOn} onCheckedChange={setSampleDataOn} />
          </div>
        </aside>

        {/* Main Area */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Header */}
          <header className="h-14 border-b border-border/30 backdrop-blur-[16px] bg-white/60 flex items-center justify-between px-6 flex-shrink-0">
            <div className="text-sm text-muted-foreground font-medium">
              {activeView === 'dashboard' && !loading && 'Dashboard'}
              {activeView === 'new-research' && 'New Research'}
              {activeView === 'saved-reports' && 'Saved Reports'}
              {activeView === 'report' && 'Report View'}
              {loading && 'Processing...'}
            </div>
            <div className="flex items-center gap-3">
              {loading && (
                <Badge variant="outline" className="gap-1.5 text-xs animate-pulse">
                  <RiLoader4Line className="h-3 w-3 animate-spin" />
                  Agent Active
                </Badge>
              )}
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <RiUser3Line className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            <main className="p-6 max-w-6xl mx-auto w-full">

              {/* Error Banner */}
              {error && (
                <div className="mb-6 flex items-center gap-3 bg-red-50 border border-red-200 text-red-800 rounded-[0.875rem] px-4 py-3">
                  <RiErrorWarningLine className="h-5 w-5 flex-shrink-0" />
                  <p className="text-sm flex-1">{error}</p>
                  <Button variant="ghost" size="sm" onClick={() => { setError(null); handleResearch() }} className="text-red-700 hover:text-red-900 hover:bg-red-100 gap-1.5 flex-shrink-0">
                    <RiPlayLine className="h-3.5 w-3.5" />
                    Retry
                  </Button>
                  <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
                    <RiCloseLine className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Loading State */}
              {loading && <LoadingView phase={loadingPhase} />}

              {/* Dashboard View */}
              {activeView === 'dashboard' && !loading && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-xl font-semibold text-foreground mb-1">Research Dashboard</h2>
                    <p className="text-sm text-muted-foreground">Ask structural engineering questions and get comprehensive comparative analysis.</p>
                  </div>

                  <ResearchInputForm
                    query={query}
                    setQuery={setQuery}
                    focusAreas={focusAreas}
                    toggleFocusArea={toggleFocusArea}
                    onSubmit={handleResearch}
                    loading={loading}
                    compact
                  />

                  {/* Sessions Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-foreground">Recent Sessions</h3>
                      {displaySessions.length > 0 && (
                        <Badge variant="secondary" className="text-[10px]">{displaySessions.length} sessions</Badge>
                      )}
                    </div>
                    {displaySessions.length === 0 ? (
                      <Card className="border-border/30 bg-white/50 rounded-[0.875rem]">
                        <CardContent className="py-16 flex flex-col items-center justify-center text-center">
                          <div className="w-16 h-16 rounded-full bg-muted/60 flex items-center justify-center mb-4">
                            <RiFileList3Line className="h-8 w-8 text-muted-foreground/50" />
                          </div>
                          <h4 className="text-sm font-semibold text-foreground mb-1">No research sessions yet</h4>
                          <p className="text-xs text-muted-foreground max-w-sm">Start your first query above to get comprehensive structural engineering analysis with comparison tables and recommendations.</p>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {displaySessions.map((session) => (
                          <SessionCard key={session.id} session={session} onClick={() => viewSession(session)} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* New Research View */}
              {activeView === 'new-research' && !loading && (
                <div className="max-w-2xl mx-auto py-12 space-y-8">
                  <div className="text-center space-y-2">
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                      <RiSearchLine className="h-7 w-7 text-primary" />
                    </div>
                    <h2 className="text-xl font-semibold text-foreground">New Structural Research</h2>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">Enter your structural engineering question and select focus areas. Our AI agents will research, analyze, and generate a comprehensive report.</p>
                  </div>
                  <ResearchInputForm
                    query={query}
                    setQuery={setQuery}
                    focusAreas={focusAreas}
                    toggleFocusArea={toggleFocusArea}
                    onSubmit={handleResearch}
                    loading={loading}
                  />
                  <div className="bg-muted/30 rounded-[0.875rem] p-4 border border-border/30">
                    <p className="text-xs font-semibold text-foreground mb-2">Example queries:</p>
                    <ul className="space-y-1.5">
                      {[
                        'Compare steel and reinforced concrete for high-rise foundations in seismic zone 4',
                        'Evaluate cross-laminated timber feasibility for 8-story residential buildings',
                        'Analyze wind load requirements for 30-story coastal building in hurricane zone',
                      ].map((ex, i) => (
                        <li key={i}>
                          <button
                            className="text-xs text-primary hover:underline text-left"
                            onClick={() => setQuery(ex)}
                          >
                            {ex}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Saved Reports View */}
              {activeView === 'saved-reports' && !loading && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold text-foreground mb-1">Saved Reports</h2>
                    <p className="text-sm text-muted-foreground">View and manage your previously generated research reports.</p>
                  </div>

                  {displaySessions.length === 0 ? (
                    <Card className="border-border/30 bg-white/50 rounded-[0.875rem]">
                      <CardContent className="py-16 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 rounded-full bg-muted/60 flex items-center justify-center mb-4">
                          <RiFileTextLine className="h-8 w-8 text-muted-foreground/50" />
                        </div>
                        <h4 className="text-sm font-semibold text-foreground mb-1">No saved reports</h4>
                        <p className="text-xs text-muted-foreground max-w-sm">Complete a research query to see your reports here.</p>
                        <Button variant="outline" size="sm" className="mt-4 gap-1.5 rounded-[0.875rem]" onClick={() => setActiveView('new-research')}>
                          <RiAddLine className="h-4 w-4" />
                          Start Research
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {displaySessions.map((session) => (
                        <Card
                          key={session.id}
                          className="border-border/40 backdrop-blur-[16px] bg-white/75 hover:shadow-md transition-all duration-200 cursor-pointer rounded-[0.875rem]"
                          onClick={() => viewSession(session)}
                        >
                          <CardContent className="py-4 px-5 flex items-center gap-4">
                            <div className="w-10 h-10 rounded-[0.625rem] bg-primary/10 flex items-center justify-center flex-shrink-0">
                              <RiFileTextLine className="h-5 w-5 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-semibold text-foreground truncate">{session.title}</h4>
                              <p className="text-xs text-muted-foreground truncate mt-0.5">{session.query}</p>
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0">
                              <div className="flex flex-wrap gap-1">
                                {Array.isArray(session.focusAreas) && session.focusAreas.slice(0, 2).map((area) => (
                                  <Badge key={area} variant="secondary" className="text-[10px] px-1.5 py-0">{area}</Badge>
                                ))}
                              </div>
                              <span className="text-xs text-muted-foreground">{formatDate(session.date)}</span>
                              {session.pdfUrl && <RiDownloadLine className="h-4 w-4 text-muted-foreground" />}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Report View */}
              {activeView === 'report' && !loading && currentReport && (
                <ReportView
                  report={currentReport.report}
                  pdfUrl={currentReport.pdfUrl}
                  onBack={() => { setCurrentReport(null); setActiveView('dashboard') }}
                  reportDate={currentReport.date}
                />
              )}
            </main>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
