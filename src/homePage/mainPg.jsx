import Aurora from "../Aurora/Aurora";
import { Link } from "react-router-dom";

export default function MainPg() {
  return (
    <section
      style={{
        position: "relative",
        height: "100vh",
        overflow: "hidden",
        background: "var(--color-gray-10)",
      }}
    >
      {/* Aurora Background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
        }}
      >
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

      {/* Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(6,21,70,0.6), rgba(6,21,70,0.9))",
          zIndex: 1,
        }}
      />

      {/* Content */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "0 24px",
          color: "#fff",
        }}
      >
        <h1
          style={{
            fontSize: "clamp(36px, 5vw, 56px)",
            fontWeight: "800",
            marginBottom: "16px",
            letterSpacing: "-0.5px",
          }}
        >
          ذات العهد
        </h1>

        <p
          style={{
            maxWidth: "720px",
            fontSize: "18px",
            lineHeight: "1.8",
            color: "var(--color-gray-9)",
            marginBottom: "32px",
          }}
        >
          منصة قانونية رقمية متكاملة تشمل العقود الإلكترونية
          وإدارة التوقيع الرقمي بأسلوب موثوق.
        </p>

        {/* CTA Button */}
        <Link to="/createContract" className="cta-btn">
          أنشئ عقدك الآن
        </Link>
      </div>
    </section>
  );
}
