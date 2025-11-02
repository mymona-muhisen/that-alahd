import ProjectCard from "./projectCard";

export default function TemplatesModal({ open, onClose, templates = [] }) {
  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose} >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>اختر قالبًا</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="templates-grid">
          {templates.map((t) => (
            <ProjectCard
              key={t.id}
              iconClass={t.iconClass}
              title={t.title}
              desc={t.title}
              onClick={() => {
                // مؤقتًا: نغلق المودال عند النقر على أي قالب
                onClose();
                // لاحقًا: فتح المحرر 
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}














// import { TemplatesData } from "./templatesData";
// import ProjectCard from "./projectCard";
// export default function templateModal({ open, onClose }){

//     if(!open) return null;
//     function handleChoose(id){
//         console.log("فتح محرر العقد:", id);
//     }
//     return(
//         <div className="modal-overlay" /*onClick={onClose}*/>
//             <div className="modal-page" /*onClick={(e) => e.stopPropagation()} */>
//                 <div className="modal-close-header">
//                     <button className="modal-close" onClick={onClose}>x</button>
//                 </div>

//                 <div className="modal-grid">
//                     {TemplatesData.map((item)=>(
//                         <ProjectCard
//                         key={item.id}
//                         iconClass={item.iconClass}
//                         title={item.title}
//                         onClick={()=>handleChoose(item.id)}/>
//                     ))}
//                 </div>
//             </div>
//         </div>
//     )
// }












// TemplatesModal.jsx
// import ProjectCard from "./projectCard";

// export default function TemplatesModal({ open, onClose, templates = [], /*onSelect*/ }) {
//   if (!open) return null;

//   return (
//     <div className="modal-overlay" onMouseDown={onClose} >
//       <div className="modal-content" onMouseDown={(e) => e.stopPropagation()}>
//         <div className="modal-header">
//           <h2>اختر قالبًا</h2>
//           <button className="modal-close" onClick={onClose} >x</button>
//         </div>

//         <div className="templates-grid">
//           {templates.map((t) => (
//             <ProjectCard
//               key={t.id}
//               iconClass={t.iconClass}
//               title={t.title}
//               desc={t.title} // لو تريد وصف أطول أضفه للـ TemplatesData
//             //   onClick={() => onSelect(t)}
//             />
//           ))}
//         </div>
//       </div>
//     </div>                      
//   );
// }

