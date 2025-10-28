import {Link} from "react-router-dom"
export default function ProjectCard({iconClass ,title , desc , text = null, path= null }){
    return(
        <Link to={path} className="project-card">
            <div>
                <i className= {iconClass} aria-hidden="true"></i>
            </div>
            <h3>{title}</h3>
            <p>{desc}</p>
            {text && (
            <div className="card-text">
                {text} <span className="arrow">↑</span>
            </div>)
            }
        </Link>
    );
}

