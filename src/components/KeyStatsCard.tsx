import React, { useState, useEffect, useCallback } from 'react';
import { 
  collection, 
  getDocs, 
  query, 
  where, 
  Timestamp 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  RefreshCw, 
  ArrowUpRight, 
  Eye, 
  ShoppingBag, 
  DollarSign, 
  Users, 
  TrendingUp, 
  Sparkles,
  Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';

export type TimeRangeOption = 'today' | '7days' | '30days' | 'all';

export interface KeyStatsData {
  siteSessions: number;
  totalSales: number;
  totalOrders: number;
  uniqueVisitors: number;
  activeVisitors: number;
  // Subtext values
  sessionsToday: number;
  sessionsYesterday: number;
  salesToday: number;
  salesYesterday: number;
  ordersToday: number;
  ordersYesterday: number;
  visitorsToday: number;
  visitorsYesterday: number;
  // Sparkline trend data series (e.g. 7-14 points)
  sessionsTrend: number[];
  salesTrend: number[];
  ordersTrend: number[];
  visitorsTrend: number[];
}

interface KeyStatsCardProps {
  className?: string;
  showLinkToFullAnalytics?: boolean;
}

/**
 * Format currency to INR (e.g., ₹2,499.00 or ₹0.00)
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

/**
 * Renders a lightweight Wix-style SVG Sparkline chart with gradient area fill and smooth curve path.
 */
const SparklineChart: React.FC<{
  data: number[];
  color?: string;
  gradientId: string;
}> = ({ data, color = '#0edb8b', gradientId }) => {
  const points = data && data.length > 0 ? data : [0, 0, 0, 0, 0, 0, 0];
  const width = 120;
  const height = 36;
  const padding = 4;

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min === 0 ? 1 : max - min;

  // Generate SVG coordinates
  const coords = points.map((val, idx) => {
    const x = padding + (idx / Math.max(1, points.length - 1)) * (width - 2 * padding);
    const y = height - padding - ((val - min) / range) * (height - 2 * padding);
    return { x, y };
  });

  // Build SVG Path string
  const pathD = coords.reduce((acc, point, i) => {
    return i === 0 ? `M ${point.x},${point.y}` : `${acc} L ${point.x},${point.y}`;
  }, '');

  // Build Closed Area Path for Gradient
  const areaD = `${pathD} L ${coords[coords.length - 1].x},${height} L ${coords[0].x},${height} Z`;

  const lastPoint = coords[coords.length - 1];

  return (
    <div className="relative w-[120px] h-[36px]">
      <svg width={width} height={height} className="overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Gradient fill underneath curve */}
        <path d={areaD} fill={`url(#${gradientId})`} />

        {/* Main trend line */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Glow end node circle */}
        {lastPoint && (
          <g>
            <circle cx={lastPoint.x} cy={lastPoint.y} r="4" fill={color} className="animate-pulse" />
            <circle cx={lastPoint.x} cy={lastPoint.y} r="2" fill="#ffffff" />
          </g>
        )}
      </svg>
    </div>
  );
};

export const KeyStatsCard: React.FC<KeyStatsCardProps> = ({
  className = '',
  showLinkToFullAnalytics = true,
}) => {
  const [timeRange, setTimeRange] = useState<TimeRangeOption>('30days');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [stats, setStats] = useState<KeyStatsData>({
    siteSessions: 0,
    totalSales: 0,
    totalOrders: 0,
    uniqueVisitors: 0,
    activeVisitors: 0,
    sessionsToday: 0,
    sessionsYesterday: 0,
    salesToday: 0,
    salesYesterday: 0,
    ordersToday: 0,
    ordersYesterday: 0,
    visitorsToday: 0,
    visitorsYesterday: 0,
    sessionsTrend: [0, 0, 0, 0, 0, 0, 0],
    salesTrend: [0, 0, 0, 0, 0, 0, 0],
    ordersTrend: [0, 0, 0, 0, 0, 0, 0],
    visitorsTrend: [0, 0, 0, 0, 0, 0, 0],
  });

  /**
   * Helper function to calculate start date for chosen time range
   */
  const getStartDate = (range: TimeRangeOption): Date => {
    const now = new Date();
    if (range === 'today') {
      const startToday = new Date(now);
      startToday.setHours(0, 0, 0, 0);
      return startToday;
    }
    if (range === '7days') {
      const start7 = new Date(now);
      start7.setDate(now.getDate() - 7);
      return start7;
    }
    if (range === '30days') {
      const start30 = new Date(now);
      start30.setDate(now.getDate() - 30);
      return start30;
    }
    // All time -> far past
    return new Date(2020, 0, 1);
  };

  /**
   * Primary Firestore Querying Logic
   */
  const fetchKeyStats = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMsg(null);

    try {
      const now = new Date();
      const startDate = getStartDate(timeRange);

      const startOfToday = new Date(now);
      startOfToday.setHours(0, 0, 0, 0);

      const startOfYesterday = new Date(startOfToday);
      startOfYesterday.setDate(startOfYesterday.getDate() - 1);

      const fiveMinsAgoIso = new Date(now.getTime() - 5 * 60 * 1000).toISOString();

      // 1. Fetch Orders from Firestore `orders` collection
      let rawOrders: any[] = [];
      const ordersPath = 'orders';
      try {
        const ordersSnap = await getDocs(collection(db, ordersPath));
        rawOrders = ordersSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch (err) {
        console.warn('[KeyStatsCard] Orders fetch warning:', err);
      }

      // 2. Fetch Sessions from Firestore `sessions` collection
      let rawSessions: any[] = [];
      const sessionsPath = 'sessions';
      try {
        const sessionsSnap = await getDocs(collection(db, sessionsPath));
        rawSessions = sessionsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch (err) {
        console.warn('[KeyStatsCard] Sessions fetch warning:', err);
      }

      // --- PROCESS ORDERS STATS ---
      let filteredOrders = rawOrders.filter(o => {
        const created = o.createdAt ? new Date(o.createdAt) : null;
        if (!created || isNaN(created.getTime())) return true;
        return created >= startDate;
      });

      // Total Sales & Total Orders in selected range
      const totalSalesVal = filteredOrders.reduce((sum, o) => {
        const amt = Number(o.totalAmount || o.totalPrice || o.amount || 0);
        return sum + (isNaN(amt) ? 0 : amt);
      }, 0);

      const totalOrdersVal = filteredOrders.length;

      // Subtext Today vs Yesterday Orders & Sales
      const ordersTodayList = rawOrders.filter(o => {
        const c = o.createdAt ? new Date(o.createdAt) : null;
        return c && c >= startOfToday;
      });
      const ordersYesterdayList = rawOrders.filter(o => {
        const c = o.createdAt ? new Date(o.createdAt) : null;
        return c && c >= startOfYesterday && c < startOfToday;
      });

      const salesTodayVal = ordersTodayList.reduce((s, o) => s + Number(o.totalAmount || o.totalPrice || 0), 0);
      const salesYesterdayVal = ordersYesterdayList.reduce((s, o) => s + Number(o.totalAmount || o.totalPrice || 0), 0);

      // --- PROCESS SESSIONS & VISITORS STATS ---
      let filteredSessions = rawSessions.filter(s => {
        const created = s.createdAt || s.lastActive ? new Date(s.createdAt || s.lastActive) : null;
        if (!created || isNaN(created.getTime())) return true;
        return created >= startDate;
      });

      const siteSessionsVal = Math.max(filteredSessions.length, rawSessions.length > 0 ? filteredSessions.length : 0);

      const uniqueVisitorIds = new Set(
        filteredSessions
          .map(s => s.visitorId || s.userId || s.id)
          .filter(Boolean)
      );
      const uniqueVisitorsVal = uniqueVisitorIds.size;

      // Active Visitors (lastActive within 5 mins)
      const activeVisitorsCount = rawSessions.filter(s => {
        if (!s.lastActive) return false;
        return new Date(s.lastActive).getTime() >= new Date(fiveMinsAgoIso).getTime();
      }).length;

      // Subtext Today vs Yesterday Sessions & Visitors
      const sessionsTodayList = rawSessions.filter(s => {
        const c = s.createdAt || s.lastActive ? new Date(s.createdAt || s.lastActive) : null;
        return c && c >= startOfToday;
      });
      const sessionsYesterdayList = rawSessions.filter(s => {
        const c = s.createdAt || s.lastActive ? new Date(s.createdAt || s.lastActive) : null;
        return c && c >= startOfYesterday && c < startOfToday;
      });

      const visitorsTodaySet = new Set(sessionsTodayList.map(s => s.visitorId || s.id));
      const visitorsYesterdaySet = new Set(sessionsYesterdayList.map(s => s.visitorId || s.id));

      // --- GENERATE BUCKETED TREND SPARKlines (7 data points) ---
      const trendPointsCount = 7;
      const sessionsTrendArr = new Array(trendPointsCount).fill(0);
      const salesTrendArr = new Array(trendPointsCount).fill(0);
      const ordersTrendArr = new Array(trendPointsCount).fill(0);
      const visitorsTrendArr = new Array(trendPointsCount).fill(0);

      const rangeMs = Math.max(1, now.getTime() - startDate.getTime());
      const bucketMs = rangeMs / trendPointsCount;

      filteredOrders.forEach(o => {
        const c = o.createdAt ? new Date(o.createdAt).getTime() : now.getTime();
        const diff = c - startDate.getTime();
        if (diff >= 0) {
          const idx = Math.min(trendPointsCount - 1, Math.floor(diff / bucketMs));
          ordersTrendArr[idx] += 1;
          salesTrendArr[idx] += Number(o.totalAmount || o.totalPrice || 0);
        }
      });

      filteredSessions.forEach(s => {
        const c = s.createdAt || s.lastActive ? new Date(s.createdAt || s.lastActive).getTime() : now.getTime();
        const diff = c - startDate.getTime();
        if (diff >= 0) {
          const idx = Math.min(trendPointsCount - 1, Math.floor(diff / bucketMs));
          sessionsTrendArr[idx] += 1;
          visitorsTrendArr[idx] += 1;
        }
      });

      setStats({
        siteSessions: siteSessionsVal,
        totalSales: totalSalesVal,
        totalOrders: totalOrdersVal,
        uniqueVisitors: uniqueVisitorsVal,
        activeVisitors: activeVisitorsCount,
        sessionsToday: sessionsTodayList.length,
        sessionsYesterday: sessionsYesterdayList.length,
        salesToday: salesTodayVal,
        salesYesterday: salesYesterdayVal,
        ordersToday: ordersTodayList.length,
        ordersYesterday: ordersYesterdayList.length,
        visitorsToday: visitorsTodaySet.size,
        visitorsYesterday: visitorsYesterdaySet.size,
        sessionsTrend: sessionsTrendArr,
        salesTrend: salesTrendArr,
        ordersTrend: ordersTrendArr,
        visitorsTrend: visitorsTrendArr,
      });
    } catch (error) {
      console.error('[KeyStatsCard] Error fetching stats:', error);
      setErrorMsg('Failed to load real-time analytics from Firestore.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [timeRange]);

  useEffect(() => {
    fetchKeyStats();
  }, [fetchKeyStats]);

  return (
    <div className={`bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm shadow-slate-100 ${className}`}>
      {/* 1. HEADER & LIVE INDICATOR & CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div className="flex items-center gap-3.5 flex-wrap">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold font-serif text-slate-900 tracking-tight">
              Analytics
            </h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-slate-100 border border-slate-200 text-slate-700">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
              Overview
            </span>
          </div>

          {/* Live Visitor Indicator Badge */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-sans font-medium bg-emerald-50/80 border border-emerald-200/60 text-emerald-800 shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${stats.activeVisitors > 0 ? 'bg-emerald-400 opacity-75' : 'bg-slate-300 opacity-0'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${stats.activeVisitors > 0 ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
            </span>
            <span className="font-semibold">
              Active Visitors:
            </span>
            <span className="text-emerald-700 font-mono">
              {stats.activeVisitors > 0 ? `${stats.activeVisitors} active now` : 'No visitors at the moment'}
            </span>
          </div>
        </div>

        {/* Top Right Actions: Time-Range Dropdown, View Analytics Link & Refresh */}
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          {/* Time Range Selector */}
          <div className="relative flex items-center">
            <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as TimeRangeOption)}
              className="pl-8 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all cursor-pointer appearance-none"
            >
              <option value="today">Today</option>
              <option value="7days">Last 7 days</option>
              <option value="30days">Last 30 days</option>
              <option value="all">All time</option>
            </select>
            <div className="pointer-events-none absolute right-2.5 text-slate-400 text-[10px]">▼</div>
          </div>

          {/* Refresh Button */}
          <button
            onClick={() => fetchKeyStats(true)}
            disabled={refreshing || loading}
            title="Refresh Analytics"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all focus:outline-none disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-teal-600' : ''}`} />
          </button>

          {/* Top Right Link to Full Analytics */}
          {showLinkToFullAnalytics && (
            <Link
              to="/admin/analytics"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-teal-700 text-xs font-medium transition-all shadow-xs"
            >
              <span>View Full Analytics</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => fetchKeyStats()} className="underline font-medium hover:text-amber-900">
            Retry
          </button>
        </div>
      )}

      {/* 2. FOUR METRIC CARDS (GRID LAYOUT) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-6">
        
        {/* CARD 1: SITE SESSIONS */}
        <div className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200 transition-all duration-200 group flex flex-col justify-between shadow-2xs hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 font-sans">
                Site Sessions
              </span>
              <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100/60 group-hover:scale-105 transition-transform">
                <Eye className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-extrabold font-serif text-slate-900 tracking-tight">
                {loading ? '...' : stats.siteSessions.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex items-end justify-between mt-4 pt-3 border-t border-slate-200/60">
            <div>
              <p className="text-[11px] text-slate-500 font-mono">
                {stats.sessionsToday} today • {stats.sessionsYesterday} yesterday
              </p>
            </div>
            <SparklineChart
              data={stats.sessionsTrend}
              color="#0d9488"
              gradientId="sparkline-sessions"
            />
          </div>
        </div>

        {/* CARD 2: TOTAL SALES */}
        <div className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200 transition-all duration-200 group flex flex-col justify-between shadow-2xs hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 font-sans">
                Total Sales
              </span>
              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 group-hover:scale-105 transition-transform">
                <DollarSign className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-extrabold font-serif text-slate-900 tracking-tight">
                {loading ? '...' : formatINR(stats.totalSales)}
              </span>
            </div>
          </div>

          <div className="flex items-end justify-between mt-4 pt-3 border-t border-slate-200/60">
            <div>
              <p className="text-[11px] text-slate-500 font-mono">
                {formatINR(stats.salesToday)} today
              </p>
            </div>
            <SparklineChart
              data={stats.salesTrend}
              color="#10b981"
              gradientId="sparkline-sales"
            />
          </div>
        </div>

        {/* CARD 3: TOTAL ORDERS */}
        <div className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200 transition-all duration-200 group flex flex-col justify-between shadow-2xs hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 font-sans">
                Total Orders
              </span>
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 group-hover:scale-105 transition-transform">
                <ShoppingBag className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-extrabold font-serif text-slate-900 tracking-tight">
                {loading ? '...' : stats.totalOrders.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex items-end justify-between mt-4 pt-3 border-t border-slate-200/60">
            <div>
              <p className="text-[11px] text-slate-500 font-mono">
                {stats.ordersToday} today • {stats.ordersYesterday} yesterday
              </p>
            </div>
            <SparklineChart
              data={stats.ordersTrend}
              color="#2563eb"
              gradientId="sparkline-orders"
            />
          </div>
        </div>

        {/* CARD 4: UNIQUE VISITORS */}
        <div className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200 transition-all duration-200 group flex flex-col justify-between shadow-2xs hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 font-sans">
                Unique Visitors
              </span>
              <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100/60 group-hover:scale-105 transition-transform">
                <Users className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-extrabold font-serif text-slate-900 tracking-tight">
                {loading ? '...' : stats.uniqueVisitors.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex items-end justify-between mt-4 pt-3 border-t border-slate-200/60">
            <div>
              <p className="text-[11px] text-slate-500 font-mono">
                {stats.visitorsToday} today • {stats.visitorsYesterday} yesterday
              </p>
            </div>
            <SparklineChart
              data={stats.visitorsTrend}
              color="#9333ea"
              gradientId="sparkline-visitors"
            />
          </div>
        </div>

      </div>
    </div>
  );
};

export default KeyStatsCard;
