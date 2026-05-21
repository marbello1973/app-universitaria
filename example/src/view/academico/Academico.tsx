import { useNavigate } from "react-router-dom";
import styles from "./Academico.module.css";

// Definir todos los iconos al inicio para evitar errores de inicialización (Hoisting)
const IconoCalendario = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
);

const IconoLibro = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
);

const IconoClase = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" /></svg>
);

const IconoEstudiante = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
);

const IconoNotas = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
);

export default function Academico() {
    const navigate = useNavigate();

    const sections = [
        { path: '/notas', label: 'Mis Notas', icon: <IconoNotas /> },
        { path: '/estudiantes', label: 'Estudiantes', icon: <IconoEstudiante /> },
        { path: '/materias', label: 'Materias', icon: <IconoLibro /> },
        { path: '/clases', label: 'Clases', icon: <IconoClase /> },
        { path: '/periodos', label: 'Periodos', icon: <IconoCalendario /> },
    ];

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h2>Módulo Académico</h2>
                <p>Gestiona la información base de la institución</p>
            </header>

            <div className={styles.hubGrid}>
                {sections.map((sec) => (
                    <div 
                        key={sec.path} 
                        className={styles.hubCard}
                        onClick={() => navigate(sec.path)}
                    >
                        <div className={styles.iconWrapper}>
                            {sec.icon}
                        </div>
                        <span>{sec.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
