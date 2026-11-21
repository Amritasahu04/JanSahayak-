import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'

export const CHART_COLORS = {
  blue: '#2563eb',
  teal: '#0d9488',
  amber: '#d97706',
  red: '#dc2626',
  slate: '#64748b',
  violet: '#7c3aed',
  sky: '#0ea5e9',
}

const AXIS = { fontSize: 12, fill: '#7c8aa5' }
const GRID = '#e8ecf4'

const tooltipStyle = {
  contentStyle: {
    borderRadius: 12,
    border: '1px solid var(--border)',
    boxShadow: 'var(--shadow-lg)',
    fontSize: 12,
    fontFamily: 'var(--font-body)',
  },
  labelStyle: { fontWeight: 700, color: '#0b2038', marginBottom: 4 },
}

const legendStyle = { fontSize: 12, paddingTop: 8 }

/** Created vs resolved over time. */
export function TrendChart({ data = [], height = 280 }) {
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="gCreated" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.blue} stopOpacity={0.28} />
              <stop offset="100%" stopColor={CHART_COLORS.blue} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gResolved" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.teal} stopOpacity={0.28} />
              <stop offset="100%" stopColor={CHART_COLORS.teal} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip {...tooltipStyle} />
          <Legend wrapperStyle={legendStyle} iconType="circle" />
          <Area
            type="monotone"
            dataKey="created"
            name="Reported"
            stroke={CHART_COLORS.blue}
            strokeWidth={2.4}
            fill="url(#gCreated)"
          />
          <Area
            type="monotone"
            dataKey="resolved"
            name="Resolved"
            stroke={CHART_COLORS.teal}
            strokeWidth={2.4}
            fill="url(#gResolved)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

const CATEGORY_COLORS = [
  CHART_COLORS.amber,
  CHART_COLORS.teal,
  CHART_COLORS.blue,
  CHART_COLORS.violet,
  CHART_COLORS.sky,
  CHART_COLORS.red,
  CHART_COLORS.slate,
]

/** Donut for category distribution. */
export function CategoryDonut({ data = [], height = 280 }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="58%"
            outerRadius="82%"
            paddingAngle={2}
            stroke="none"
          >
            {data.map((entry, i) => (
              <Cell key={entry.category || entry.name} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            {...tooltipStyle}
            formatter={(value, name) => [
              `${value} (${total ? Math.round((value / total) * 100) : 0}%)`,
              name,
            ]}
          />
          <Legend wrapperStyle={legendStyle} iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

const STATUS_HEX = {
  submitted: CHART_COLORS.slate,
  acknowledged: CHART_COLORS.blue,
  in_progress: CHART_COLORS.amber,
  resolved: CHART_COLORS.teal,
  rejected: CHART_COLORS.red,
}

/** Vertical bars for status distribution (single-hue per status). */
export function StatusBars({ data = [], height = 280 }) {
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip {...tooltipStyle} cursor={{ fill: 'rgba(37,99,235,0.06)' }} />
          <Bar dataKey="value" name="Complaints" radius={[6, 6, 0, 0]} maxBarSize={54}>
            {data.map((entry) => (
              <Cell key={entry.status} fill={STATUS_HEX[entry.status] || CHART_COLORS.blue} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Horizontal bars comparing assigned vs resolved per department. */
export function DeptBars({ data = [], height = 320 }) {
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
          barCategoryGap={14}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
          <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ ...AXIS, width: 150 }}
            width={150}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip {...tooltipStyle} cursor={{ fill: 'rgba(37,99,235,0.06)' }} />
          <Legend wrapperStyle={legendStyle} iconType="circle" />
          <Bar dataKey="assigned" name="Assigned" fill={CHART_COLORS.blue} radius={[0, 5, 5, 0]} maxBarSize={16} />
          <Bar dataKey="resolved" name="Resolved" fill={CHART_COLORS.teal} radius={[0, 5, 5, 0]} maxBarSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Daily intake volume. */
export function VolumeArea({ data = [], height = 260 }) {
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="gVolume" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.violet} stopOpacity={0.3} />
              <stop offset="100%" stopColor={CHART_COLORS.violet} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} interval="preserveStartEnd" />
          <YAxis tick={AXIS} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip {...tooltipStyle} />
          <Area
            type="monotone"
            dataKey="count"
            name="Complaints"
            stroke={CHART_COLORS.violet}
            strokeWidth={2.4}
            fill="url(#gVolume)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Simple horizontal progress rows used for resolution rates. */
export function MiniLineChart({ data = [], dataKey = 'value', height = 240 }) {
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS} axisLine={false} tickLine={false} />
          <Tooltip {...tooltipStyle} />
          <Line type="monotone" dataKey={dataKey} stroke={CHART_COLORS.blue} strokeWidth={2.6} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
