import { Link } from "react-router-dom";

export default function ProjectCard({iconClass ,title , desc=null, text = null, path= null , onClick = null  }){

        const inner =(
            <>
                
                <div >
                    <i className= {iconClass} aria-hidden="true"></i>
                </div>
                <h3>{title}</h3>
                {desc && (<p>{desc}</p>)}
                {text && (
                <div className="card-text">
                    {text} <span className="arrow">↑</span>
                </div>
                )}
                
        </>
        );
        
        

    if (onClick) {
    return (
        <div className="project-card" onClick={onClick}>
        {inner}
        </div>
    );
}
 if (path) {
    return (
      <Link to={path} className="project-card">
        {inner}
      </Link>
    );
  }
}