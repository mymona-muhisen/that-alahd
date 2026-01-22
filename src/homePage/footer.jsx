import { Link } from 'react-router-dom';

export default function Footer() {
  const scrollToServices = () => {
    const servicesSection = document.getElementById('services-section');
    if (servicesSection) {
      servicesSection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  return (
    <section className="final-cta-section">
      <div className="container">
        <div className="final-cta-content">
          <h2 className="final-cta-title">جاهز لتبدأ رحلتك القانونية الرقمية؟</h2>
          <p className="final-cta-description">
            انضم إلى العملاء الذين يثقون بنا لإدارة عقودهم وتوقيعاتهم الإلكترونية.
          </p>
          <div className="final-cta-buttons">
            <Link to="/createContract" className="cta-btn primary">
              انشئ عقدك الأول
            </Link>
            <button 
              onClick={scrollToServices}
              className="cta-btn secondary"
            >
              اطلع على خدماتنا
            </button>
          </div>
          <p className="final-cta-note">
            جرّب القوالب الجاهزة لكتابة عقود
          </p>
        </div>
      </div>
    </section>
  );
}