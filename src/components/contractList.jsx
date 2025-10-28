import { ContractsData } from "./ContractsData";
import ProjectCard from "./projectCard";
export default function contractList() {
  // const navigate = useNavigate();

  return (
      <div className="contract-list">
        {ContractsData.map((item) => (
          <ProjectCard
            key={item.id}
            className={`contract-${item.id}`}
            iconClass={item.iconClass}
            title={item.title}
            desc={item.desc}
            text={item.text}
            path={item.path}
            // onClick={() => navigate(c.path)}
          />
        ))}
      </div>
  );
}
