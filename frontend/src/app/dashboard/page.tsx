'use client';

import {
    AnimatedNumber,
    BarChart,
    DonutChart,
    LineChart,
    ProgressBar,
} from '@/components/Charts';
import CurrencyIcon from '@/components/CurrencyIcon';
import PageHeader from '@/components/PageHeader';
import { Skeleton } from '@/components/Skeleton';
import { useAuth } from '@/context/AuthContext';
import {
    commissionApi,
    dashboardApi,
    loyaltyApi,
    type CommissionBalanceResponse,
    type DashboardStatsResponse,
    type LoyaltyBalanceResponse,
} from '@/lib/api';
import { ROUTES } from '@/lib/constants';
import { cn, formatCurrency, formatNumber, toNumber } from '@/lib/utils';
import { UserRole } from '@/types';
import {
    ArrowRight,
    Clock,
    Gift,
    Package,
    ShoppingCart,
    Star,
    TrendingUp,
    Users,
    Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface ChartData {
  label: string;
  value: number;
  color?: string;
}

interface RecentPurchaseItem {
  _id: string;
  total: number;
  createdAt: string;
  customerName: string;
  productCount: number;
}

interface DashboardState {
  commissionBalance: number;
  totalEarned: number;
  loyaltyBalance: number;
  totalLoyaltyEarned: number;
  totalLoyaltyRedeemed: number;
  purchaseCount: number;
  productCount: number;
  userCount: number;
  recentPurchaseTotal: number;
  weeklySales: ChartData[];
  monthlyRevenue: ChartData[];
  userDistribution: ChartData[];
  salesTarget: number;
  customerTarget: number;
  productTarget: number;
  // Trend percentages
  revenueTrend: number;
  commissionTrend: number;
  loyaltyTrend: number;
  purchaseTrend: number;
  // Platform totals (for admin)
  totalPlatformCommission: number;
  totalPlatformLoyalty: number;
  // Recent purchases
  recentPurchases: RecentPurchaseItem[];
}

const DEFAULT_STATE: DashboardState = {
  commissionBalance: 0,
  totalEarned: 0,
  loyaltyBalance: 0,
  totalLoyaltyEarned: 0,
  totalLoyaltyRedeemed: 0,
  purchaseCount: 0,
  productCount: 0,
  userCount: 0,
  recentPurchaseTotal: 0,
  weeklySales: [],
  monthlyRevenue: [],
  userDistribution: [],
  salesTarget: 100000,
  customerTarget: 50,
  productTarget: 100,
  revenueTrend: 0,
  commissionTrend: 0,
  loyaltyTrend: 0,
  purchaseTrend: 0,
  totalPlatformCommission: 0,
  totalPlatformLoyalty: 0,
  recentPurchases: [],
};

// ─── Skeleton ────────────────────────────────────────────────────────────────

function DashboardSkeleton() {
  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-72" />
        </div>
      </div>

      {/* Stats — 4 cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card p-5 space-y-4">
            <div className="flex items-start justify-between">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <Skeleton className="h-6 w-14 rounded-full" />
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-7 w-28" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-36" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts row 1: bar chart (2-col) + donut (1-col) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-2 card p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-44" />
            </div>
            <Skeleton className="h-6 w-14 rounded-full" />
          </div>
          <div className="flex items-end gap-2 h-32 mt-2">
            {[65, 45, 80, 55, 90, 70, 50].map((h, i) => (
              <Skeleton key={i} className="flex-1 rounded-t-md" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>

        <div className="card p-4">
          <div className="space-y-1.5 mb-3">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-3 w-32" />
          </div>
          <div className="flex items-center justify-center my-3">
            <div className="relative h-24 w-24">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="absolute inset-0 m-auto h-14 w-14 rounded-full bg-white" />
            </div>
          </div>
          <div className="space-y-2 mt-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-3 w-3 rounded-full" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-3 w-8" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts row 2: revenue trend + recent purchases + goals */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="card p-4">
          <div className="space-y-1.5 mb-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-32 w-full rounded-lg" />
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-4 w-4 rounded" />
          </div>
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                <div className="space-y-1">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
          </div>
        </div>

        <div className="card p-4">
          <div className="space-y-1.5 mb-4">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-36" />
          </div>
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="space-y-1.5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-3 w-52" />
          </div>
          <Skeleton className="h-5 w-5 rounded" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-gray-200">
              <Skeleton className="h-12 w-12 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user, hasRole } = useAuth();
  const [stats, setStats] = useState<DashboardState>(DEFAULT_STATE);
  const [loading, setLoading] = useState(true);

  const isAdmin = hasRole(UserRole.ADMIN);
  const isConsultant = hasRole(UserRole.CONSULTANT);
  const canViewCommissions = isAdmin || isConsultant;

  const loadStats = useCallback(async () => {
    try {
      const results: DashboardState = { ...DEFAULT_STATE };

      console.log('Loading dashboard stats...', { isAdmin, canViewCommissions });

      // Fetch dashboard stats from API (includes charts data) - for all authenticated users
      try {
        const dashboardRes = await dashboardApi.getStats() as DashboardStatsResponse;
        console.log('Dashboard API response:', dashboardRes);
        const dashStats = dashboardRes?.stats;
        if (dashStats) {
          results.purchaseCount = dashStats.purchaseCount || 0;
          results.productCount = dashStats.productCount || 0;
          results.userCount = dashStats.userCount || 0;
          results.recentPurchaseTotal = dashStats.recentPurchaseTotal || 0;
          results.weeklySales = dashStats.weeklySales || [];
          results.monthlyRevenue = dashStats.monthlyRevenue || [];
          results.userDistribution = dashStats.userDistribution || [];
          results.salesTarget = dashStats.salesTarget || 100000;
          results.customerTarget = dashStats.customerTarget || 50;
          results.productTarget = dashStats.productTarget || 100;
          // Trend percentages from API
          results.revenueTrend = dashStats.revenueTrend ?? 0;
          results.commissionTrend = dashStats.commissionTrend ?? 0;
          results.loyaltyTrend = dashStats.loyaltyTrend ?? 0;
          results.purchaseTrend = dashStats.purchaseTrend ?? 0;
          // Platform totals for admin
          results.totalPlatformCommission = dashStats.totalPlatformCommission ?? 0;
          results.totalPlatformLoyalty = dashStats.totalPlatformLoyalty ?? 0;
          // Recent purchases
          results.recentPurchases = dashStats.recentPurchases || [];
        }
      } catch (err) {
        console.error('Dashboard stats API error:', err);
      }

      // Fetch commission balance
      if (canViewCommissions) {
        try {
          const commission = await commissionApi.balance() as CommissionBalanceResponse;
          console.log('Commission API response:', commission);
          results.commissionBalance = toNumber(commission?.balance?.available);
          results.totalEarned = toNumber(commission?.balance?.total);
        } catch (err) {
          console.error('Commission API error:', err);
        }
      }

      // Fetch loyalty balance
      try {
        const loyalty = await loyaltyApi.balance() as LoyaltyBalanceResponse;
        console.log('Loyalty API response:', loyalty);
        results.loyaltyBalance = toNumber(loyalty?.balance?.current);
        results.totalLoyaltyEarned = toNumber(loyalty?.balance?.totalEarned);
        results.totalLoyaltyRedeemed = toNumber(loyalty?.balance?.totalRedeemed);
      } catch (err) {
        console.error('Loyalty API error:', err);
      }

      console.log('Final stats:', results);
      setStats(results);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  }, [canViewCommissions, isAdmin]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  // Use API data for charts, with fallback empty arrays
  const weeklySalesData = stats.weeklySales.length > 0 ? stats.weeklySales : [
    { label: 'Mon', value: 0 }, { label: 'Tue', value: 0 }, { label: 'Wed', value: 0 },
    { label: 'Thu', value: 0 }, { label: 'Fri', value: 0 }, { label: 'Sat', value: 0 }, { label: 'Sun', value: 0 },
  ];
  
  const monthlyRevenueData = stats.monthlyRevenue.length > 0 ? stats.monthlyRevenue : [];
  
  const userDistributionData = stats.userDistribution.length > 0 ? stats.userDistribution : [
    { label: 'Customers', value: 0, color: '#6366f1' },
    { label: 'Consultants', value: 0, color: '#22c55e' },
    { label: 'Admins', value: 0, color: '#f97316' },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.firstName ?? 'User'}!`}
        description={isAdmin ? "Platform overview and performance metrics." : "Here's an overview of your RewardFlow account."}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Admin sees platform-wide commission, others see personal */}
        {isAdmin ? (
          <StatCard
            title="Platform Commission"
            value={stats.totalPlatformCommission}
            formatFn={formatCurrency}
            subtitle="Total generated on platform"
            icon={<CurrencyIcon className="h-5 w-5" />}
            color="green"
            trend={stats.commissionTrend}
          />
        ) : canViewCommissions ? (
          <StatCard
            title="Commission Balance"
            value={stats.commissionBalance}
            formatFn={formatCurrency}
            subtitle={`Total earned: ${formatCurrency(stats.totalEarned)}`}
            icon={<CurrencyIcon className="h-5 w-5" />}
            color="green"
            trend={stats.commissionTrend}
          />
        ) : null}

        {/* Admin sees platform-wide loyalty, others see personal */}
        {isAdmin ? (
          <StatCard
            title="Platform Loyalty Points"
            value={stats.totalPlatformLoyalty}
            formatFn={formatNumber}
            subtitle="Total awarded to users"
            icon={<Star className="h-5 w-5" />}
            color="yellow"
            trend={stats.loyaltyTrend}
          />
        ) : (
          <StatCard
            title="Loyalty Points"
            value={stats.loyaltyBalance}
            formatFn={formatNumber}
            subtitle={`Earned: ${formatNumber(stats.totalLoyaltyEarned)} | Used: ${formatNumber(stats.totalLoyaltyRedeemed)}`}
            icon={<Star className="h-5 w-5" />}
            color="yellow"
            trend={stats.loyaltyTrend}
          />
        )}

        {isAdmin && (
          <>
            <StatCard
              title="Total Purchases"
              value={stats.purchaseCount}
              formatFn={formatNumber}
              subtitle="All platform orders"
              icon={<ShoppingCart className="h-5 w-5" />}
              color="blue"
              trend={stats.purchaseTrend}
            />
            <StatCard
              title="Active Products"
              value={stats.productCount}
              formatFn={formatNumber}
              subtitle="Available in catalog"
              icon={<Package className="h-5 w-5" />}
              color="purple"
            />
          </>
        )}

        {!isAdmin && canViewCommissions && (
          <StatCard
            title="Total Earned"
            value={stats.totalEarned}
            formatFn={formatCurrency}
            icon={<TrendingUp className="h-5 w-5" />}
            color="green"
            trend={stats.commissionTrend}
          />
        )}
      </div>

      {/* Charts Section */}
      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {/* Weekly Sales Bar Chart */}
          <div className="md:col-span-2 card p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Weekly Sales</h3>
                <p className="text-xs text-gray-500">Sales performance this week</p>
              </div>
              <div className={cn(
                "flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full",
                stats.revenueTrend >= 0 
                  ? "text-green-600 bg-green-50" 
                  : "text-red-600 bg-red-50"
              )}>
                <TrendingUp className={cn("h-3 w-3", stats.revenueTrend < 0 && "rotate-180")} />
                {stats.revenueTrend >= 0 ? '+' : ''}{stats.revenueTrend}%
              </div>
            </div>
            <BarChart data={weeklySalesData} height={120} />
          </div>

          {/* User Distribution Donut */}
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-0.5">Users</h3>
            <p className="text-xs text-gray-500 mb-3">Distribution by role</p>
            <DonutChart
              data={userDistributionData}
              size={100}
              thickness={14}
              centerValue={formatNumber(stats.userCount)}
              centerLabel="Total"
            />
          </div>
        </div>
      )}

      {/* Revenue Trend, Recent Purchases & Progress */}
      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {/* Revenue Trend Line Chart */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Revenue Trend</h3>
                <p className="text-xs text-gray-500">Monthly revenue</p>
              </div>
            </div>
            <LineChart 
              data={monthlyRevenueData.length > 0 ? monthlyRevenueData : [{ label: 'No data', value: 0 }]} 
              height={120}
              color="#6366f1"
              showArea
            />
          </div>

          {/* Recent Purchases */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Recent Purchases</h3>
                <p className="text-xs text-gray-500">Latest orders</p>
              </div>
              <Clock className="h-4 w-4 text-gray-400" />
            </div>
            <div className="space-y-2">
              {stats.recentPurchases.length > 0 ? (
                stats.recentPurchases.slice(0, 4).map((purchase) => (
                  <div key={purchase._id} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 truncate">{purchase.customerName}</p>
                      <p className="text-xs text-gray-500">
                        {purchase.productCount} item{purchase.productCount !== 1 ? 's' : ''} • {new Date(purchase.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-green-600 ml-2">
                      {formatCurrency(purchase.total)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-4">
                  <ShoppingCart className="h-6 w-6 text-gray-300 mx-auto mb-1" />
                  <p className="text-xs text-gray-400">No recent purchases</p>
                </div>
              )}
            </div>
          </div>

          {/* Goals Progress */}
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-0.5">Monthly Goals</h3>
            <p className="text-xs text-gray-500 mb-3">Track your targets</p>
            
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs font-medium text-gray-700">Sales Target</span>
                  <span className="text-xs text-gray-500">{formatCurrency(stats.recentPurchaseTotal)} / {formatCurrency(stats.salesTarget)}</span>
                </div>
                <ProgressBar 
                  value={stats.recentPurchaseTotal} 
                  max={stats.salesTarget} 
                  color="bg-brand-500" 
                  showLabel={false}
                  size="sm"
                />
              </div>
              
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs font-medium text-gray-700">New Customers</span>
                  <span className="text-xs text-gray-500">{stats.userCount} / {stats.customerTarget}</span>
                </div>
                <ProgressBar 
                  value={stats.userCount} 
                  max={stats.customerTarget} 
                  color="bg-green-500" 
                  showLabel={false}
                  size="sm"
                />
              </div>
              
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs font-medium text-gray-700">Products Listed</span>
                  <span className="text-xs text-gray-500">{stats.productCount} / {stats.productTarget}</span>
                </div>
                <ProgressBar 
                  value={stats.productCount} 
                  max={stats.productTarget} 
                  color="bg-purple-500" 
                  showLabel={false}
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <section className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
            <p className="text-sm text-gray-500">Common tasks at your fingertips</p>
          </div>
          <Zap className="h-5 w-5 text-yellow-500" />
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {canViewCommissions && (
            <QuickActionCard
              href={ROUTES.PURCHASES}
              icon={<ShoppingCart className="h-6 w-6" />}
              label="Record Purchase"
              description="Add a new sale"
              color="blue"
            />
          )}
          <QuickActionCard
            href={ROUTES.REDEMPTION}
            icon={<Gift className="h-6 w-6" />}
            label="Redeem Points"
            description="Use loyalty points"
            color="yellow"
          />
          {isAdmin && (
            <>
              <QuickActionCard
                href={ROUTES.PRODUCTS}
                icon={<Package className="h-6 w-6" />}
                label="Manage Products"
                description="Add or edit products"
                color="purple"
              />
              <QuickActionCard
                href={ROUTES.USERS}
                icon={<Users className="h-6 w-6" />}
                label="Manage Users"
                description="View all users"
                color="green"
              />
            </>
          )}
        </div>
      </section>
    </>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

interface StatCardProps {
  title: string;
  value: number;
  formatFn?: (n: number) => string;
  subtitle?: string;
  icon: React.ReactNode;
  color: 'green' | 'yellow' | 'blue' | 'purple' | 'red';
  trend?: number;
}

const colorStyles = {
  green: 'bg-green-50 text-green-600',
  yellow: 'bg-yellow-50 text-yellow-600',
  blue: 'bg-blue-50 text-blue-600',
  purple: 'bg-purple-50 text-purple-600',
  red: 'bg-red-50 text-red-600',
};

function StatCard({ title, value, formatFn = formatNumber, subtitle, icon, color, trend }: StatCardProps) {
  return (
    <div className="card p-5 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className={cn('p-2.5 rounded-xl', colorStyles[color])}>
          {icon}
        </div>
        {trend !== undefined && (
          <span className={cn(
            'text-xs font-medium px-2 py-1 rounded-full',
            trend >= 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
          )}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="mt-4">
        <AnimatedNumber
          value={value}
          formatFn={formatFn}
          className="text-2xl font-bold text-gray-900"
        />
        <p className="text-sm text-gray-500 mt-1">{title}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

interface QuickActionCardProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  description: string;
  color: 'blue' | 'yellow' | 'purple' | 'green';
}

function QuickActionCard({ href, icon, label, description, color }: QuickActionCardProps) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 p-4 rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all duration-200 bg-white"
    >
      <div className={cn('p-3 rounded-xl', colorStyles[color])}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 group-hover:text-brand-600 transition-colors">
          {label}
        </p>
        <p className="text-xs text-gray-500 truncate">{description}</p>
      </div>
      <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-brand-600 group-hover:translate-x-1 transition-all" />
    </Link>
  );
}
