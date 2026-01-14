import { ServicesData } from "../Services/servicesData";
import ProjectCard from "../components/projectCard";
export default function ServicesList() {
  return (
    <div className="services-list">
      {ServicesData.map((service) => (
        <ProjectCard
          key={service.id}
          iconClass={service.iconClass}
          title={service.title}
          desc={service.desc}
          path={service.path}
        />
      ))}
    </div>
  );
}
