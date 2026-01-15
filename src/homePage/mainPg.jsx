import Aurora from "../Aurora/Aurora";
import { Link } from "react-router-dom";

export default function MainPg() {
  return (
    <section className="hero-section">
      <div className="aurora-background">
        <Aurora
          colorStops={[
            "var(--color-blue-1)",
            "var(--color-blue-9)",
            "var(--color-blue-4)",
          ]}
          amplitude={1}
          blend={0.35}
          speed={0.6}
        />
      </div>

      <div className="hero-overlay" />

      <div className="hero-content">
        <h1 className="hero-title">ذات العهد</h1>

        <p className="hero-description">
          منصة قانونية رقمية متكاملة تشمل العقود الإلكترونية
          وإدارة التوقيع الرقمي بأسلوب موثوق.
        </p>

        <Link to="/createContract" className="cta-btn">
          أنشئ عقدك الآن
        </Link>
      </div>
    </section>
  );
}