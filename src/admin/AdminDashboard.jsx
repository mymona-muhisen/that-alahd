import { useState, useEffect } from "react";
import { 
  getAdminDailyStats,
  getAdminMonthlyStats,
  getAdminGeneralStats 
} from "../api/apiRequests";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  ResponsiveContainer
} from "recharts";

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    daily: null,
    monthly: null,
    general: null
  });
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    loadAdminStats();
  }, []);

  const loadAdminStats = async () => {
    setLoading(true);
    try {
      const [dailyRes, monthlyRes, generalRes] = await Promise.all([
        getAdminDailyStats(),
        getAdminMonthlyStats(),
        getAdminGeneralStats()
      ]);

      if (dailyRes.success) setStats(prev => ({ ...prev, daily: dailyRes.data }));
      if (monthlyRes.success) setStats(prev => ({ ...prev, monthly: monthlyRes.data }));
      if (generalRes.success) setStats(prev => ({ ...prev, general: generalRes.data }));
    } catch (error) {
      console.error("Error loading admin stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard-loading-container">
        <i className="fas fa-spinner fa-spin fa-2x"></i>
        <h3>جاري تحميل لوحة التحكم...</h3>
      </div>
    );
  }

  const invoiceData = stats.daily ? [
    { 
      name: 'مدفوعة', 
      value: stats.daily.paid_invoices, 
      color: '#00C49F'
    },
    { 
      name: 'معلقة', 
      value: stats.daily.pending_invoices, 
      color: '#FF8042'
    },
    { 
      name: 'إجمالي', 
      value: stats.daily.total_invoices, 
      color: 'var(--color-blue-1)'
    }
  ] : [];

  const dailySummary = [
    { 
      name: 'فواتير اليوم', 
      value: stats.daily?.total_invoices || 0,
      icon: 'fas fa-file-invoice',
    },
    { 
      name: 'إجمالي المدفوعات', 
      value: `${(stats.daily?.total_amount || 0).toLocaleString()} $`,
      icon: 'fas fa-money-bill-wave'
    }
  ];

  return (
    <div className="admin-dashboard-container">

      {/* Header */}
      <div className="admin-dashboard-header">
        <h1>
          <i className="fas fa-tachometer-alt"></i> 
          لوحة تحكم المدير
        </h1>
        <button 
          onClick={loadAdminStats}
          className="btn btn--secondary admin-dashboard-update-btn"
        >
          <i className="fas fa-sync-alt"></i> 
          <span>تحديث</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="admin-dashboard-tabs">
        <button 
          onClick={() => setActiveTab("overview")} 
          className={`admin-dashboard-tab admin-dashboard-tab-overview ${activeTab === "overview" ? "active" : ""}`}
        >
          <i className="fas fa-chart-pie"></i> 
          نظرة عامة
        </button>
        <button 
          onClick={() => setActiveTab("financial")} 
          className={`admin-dashboard-tab admin-dashboard-tab-financial ${activeTab === "financial" ? "active" : ""}`}
        >
          <i className="fas fa-money-bill-wave"></i> 
          المالية
        </button>

      </div>

      {/* Overview */}
      {activeTab === "overview" && (
        <div className="admin-dashboard-overview">

          <div className="admin-dashboard-cards-grid">
            {dailySummary.map((item, i) => (
              <div key={i} className="admin-dashboard-card admin-dashboard-card-blue">
                <h3>
                  <i className={item.icon}></i>
                  {item.name}
                </h3>
                <p>{item.value}</p>
              </div>
            ))}
          </div>

          <div className="admin-dashboard-chart-container">
            <h3>الفواتير اليومية</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={invoiceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                <XAxis 
                  dataKey="name" 
                  stroke="var(--text-muted)"
                />
                <YAxis 
                  stroke="var(--text-muted)"
                />
                <Tooltip 
                  contentStyle={{
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-light)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)'
                  }}
                />
                <Legend />
                <Bar dataKey="value">
                  {invoiceData.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* General Stats */}
          <div className="admin-dashboard-general-stats">
            <h3>
              <i className="fas fa-chart-bar"></i>
              إحصائيات عامة
            </h3>
            <div className="admin-dashboard-stats-grid">
              <div className="admin-dashboard-stat-item">
                <div className="admin-dashboard-stat-label admin-dashboard-stat-label-blue">
                  <i className="fas fa-file-invoice"></i>
                  إجمالي الفواتير
                </div>
                <div className="admin-dashboard-stat-value admin-dashboard-stat-blue">
                  {stats.general?.total_invoices || 0}
                </div>
              </div>
              <div className="admin-dashboard-stat-item">
                <div className="admin-dashboard-stat-label admin-dashboard-stat-label-green">
                  <i className="fas fa-check-circle"></i>
                  المدفوعة
                </div>
                <div className="admin-dashboard-stat-value admin-dashboard-stat-green">
                  {stats.general?.paid_invoices || 0}
                </div>
              </div>
              <div className="admin-dashboard-stat-item">
                <div className="admin-dashboard-stat-label admin-dashboard-stat-label-orange">
                  <i className="fas fa-clock"></i>
                  المعلقة
                </div>
                <div className="admin-dashboard-stat-value admin-dashboard-stat-orange">
                  {stats.general?.pending_invoices || 0}
                </div>
              </div>
              <div className="admin-dashboard-stat-item">
                <div className="admin-dashboard-stat-label admin-dashboard-stat-label-purple">
                  <i className="fas fa-percentage"></i>
                  معدل الدفع
                </div>
                <div className="admin-dashboard-stat-value admin-dashboard-stat-purple">
                  {stats.general?.payment_rate || 0}%
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Financial */}
      {activeTab === "financial" && (
        <div className="admin-dashboard-tab-content">
          <h3>
            <i className="fas fa-money-bill-wave"></i>
            الإحصائيات المالية
          </h3>
          
          <div className="financial-stats-grid">
            <div className="financial-stat-item">
              <h4>
                <i className="fas fa-calendar-day"></i>
                إجمالي اليوم
              </h4>
              <p>
                {(stats.daily?.total_amount || 0).toLocaleString()} $
              </p>
            </div>
            
            <div className="financial-stat-item">
              <h4>
                <i className="fas fa-calendar-alt"></i>
                إجمالي الشهر
              </h4>
              <p>
                {(stats.monthly?.total_amount || 0).toLocaleString()} $
              </p>
            </div>
            
            <div className="financial-stat-item">
              <h4>
                <i className="fas fa-chart-line"></i>
                متوسط اليومي
              </h4>
              <p>
                {stats.monthly?.average_daily ? `${stats.monthly.average_daily.toLocaleString()} $` : '0 $'}
              </p>
            </div>
          </div>

          {/* تفاصيل إضافية */}
          <div className="financial-details-section">
            <h4>
              <i className="fas fa-info-circle"></i>
              تفاصيل المدفوعات
            </h4>
            <div className="financial-details-grid">
              <div className="financial-detail-item">
                <div className="financial-detail-label">عدد الفواتير اليوم</div>
                <div className="financial-detail-value">
                  {stats.daily?.total_invoices || 0}
                </div>
              </div>
              <div className="financial-detail-item">
                <div className="financial-detail-label-muted">متوسط الفاتورة</div>
                <div className="financial-detail-value">
                  {stats.daily?.average_amount ? `${Math.round(stats.daily.average_amount).toLocaleString()} $` : '0 $'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}