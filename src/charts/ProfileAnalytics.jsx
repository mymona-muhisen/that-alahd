  import { useState, useEffect } from "react";
  import {
    getUserDailyReport,
    getUserFinancialReport,
    getUserActivityReport,
  } from "../api/apiRequests";
  import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    BarChart,
    Bar,
    Legend,
  } from "recharts";

  export default function ProfileAnalytics() {
    const [loading, setLoading] = useState(true);
    const [daily, setDaily] = useState(null);
    const [financial, setFinancial] = useState(null);
    const [activity, setActivity] = useState(null);

    useEffect(() => {
      const fetchReports = async () => {
        setLoading(true);
        try {
          const [dailyRes, financialRes, activityRes] = await Promise.all([
            getUserDailyReport(),
            getUserFinancialReport(),
            getUserActivityReport(),
          ]);

          if (dailyRes.success) setDaily(dailyRes.data);
          if (financialRes.success) setFinancial(financialRes.data);
          if (activityRes.success) setActivity(activityRes.data);
        } catch (err) {
          console.error("Error fetching reports:", err);
        } finally {
          setLoading(false);
        }
      };

      fetchReports();
    }, []);

    if (loading) return <p>جارٍ تحميل البيانات والإحصائيات...</p>;

    const timelineData = daily?.date
      ? [{ date: daily.date, count: daily?.اليوم?.عقود_منشأة ?? 0 }]
      : [];

    const paymentData = financial?.المالية
      ? [
          { name: "مدفوع", value: financial.المالية?.فواتير_مدفوعة ?? 0 },
          { name: "معلق", value: financial.المالية?.فواتير_معلقة ?? 0 },
        ]
      : [];

    return (
      <div style={{ padding: 20 }}>
        <h2>إحصائياتي</h2>

        {/* الملخصات */}
        <div style={{ display: "flex", gap: 20, marginTop: 20 }}>
          <div style={{ flex: 1, background: "#f0f2f5", padding: 15, borderRadius: 8 }}>
            <h3>عقود اليوم</h3>
            <p>{daily?.اليوم?.عقود_منشأة ?? 0}</p>
          </div>
          <div style={{ flex: 1, background: "#f0f2f5", padding: 15, borderRadius: 8 }}>
            <h3>الفواتير المدفوعة</h3>
            <p>{financial?.المالية?.فواتير_مدفوعة ?? 0}</p>
          </div>
          <div style={{ flex: 1, background: "#f0f2f5", padding: 15, borderRadius: 8 }}>
            <h3>الفواتير المعلقة</h3>
            <p>{financial?.المالية?.فواتير_معلقة ?? 0}</p>
          </div>
        </div>

        {/* الرسوم البيانية */}
        <div style={{ marginTop: 40 }}>
          <h3>تطور العقود اليوم</h3>
          <LineChart width={600} height={300} data={timelineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#1e3c72" />
          </LineChart>
        </div>

        <div style={{ marginTop: 40 }}>
          <h3>حالة الدفع</h3>
          <BarChart width={400} height={250} data={paymentData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="value" fill="#1e3c72" />
          </BarChart>
        </div>

        {/* بيانات النشاط */}
        <div style={{ marginTop: 40 }}>
          <h3>نشاطي</h3>
          <p>أيام نشطة: {activity?.نشاطي?.أيام_نشطة ?? 0}</p>
          <p>إجمالي الفواتير آخر 30 يوم: {activity?.نشاطي?.إجمالي_الفواتير ?? 0}</p>
          <p>آخر نشاط: {activity?.نشاطي?.آخر_نشاط ?? "لا يوجد نشاط"}</p>
        </div>
      </div>
    );
  }
