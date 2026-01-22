import MainPg from "./mainPg";
import ServicesList from "./servicesList";
import Header from "../Header/header";
import Footer from "./footer";
export default function gother() {
  return (
    <>
      <MainPg />
      <Header
                title="خدماتنا"
                subtitle="نقدم مجموعة شاملة من الخدمات القانونية الرقمية لتلبية جميع احتياجاتك."
              />
<div id="services-section">
        <ServicesList />
      </div>
             <Footer />
    </>
  );
}