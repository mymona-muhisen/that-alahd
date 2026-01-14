import MainPg from "./mainPg";
import ServicesList from "./servicesList";
import Header from "../Header/header";

export default function gother() {
  return (
    <>
      <MainPg />
      <Header
                title="خدماتنا"
                subtitle="نقدم مجموعة شاملة من الخدمات القانونية الرقمية لتلبية جميع احتياجاتك."
              />
      <ServicesList />
    </>
  );
}