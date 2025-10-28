import "./components/style.css";
import Header from "./components/header";
import ServicesList from "./components/ServicesList";
import ContractList from "./components/contractList";
import { Route, Routes } from "react-router-dom";

function App() {

  
  return (
    <div className="App">
      <Routes>
          <Route path="/" element={<>
            <Header
              title="خدماتنا"
              subtitle="نقدم مجموعة شاملة من الخدمات القانونية الرقمية لتلبية جميع احتياجاتك."/>
              <ServicesList/>
              <footer>
                <p>هل لديك مشروع؟ تواصل معنا!</p>
                </footer>
          </>}/>
          <Route path="/contract" element={<>
            <Header
            title="إنشاء العقد"
            subtitle=" أنشئ عقدًا من الصفر أو استخدم قالب جاهز للتعديل."/>
            <ContractList/>
              
          </>
        }/>
      </Routes>
      
      
    
    </div>
  );
}

export default App;
