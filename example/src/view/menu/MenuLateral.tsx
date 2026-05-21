import { NavLink } from "react-router-dom";
import styles from "./MenuLateral.module.css";

const IconoDashboard = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></svg>
);

const IconoCalendario = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
);

const IconoLibro = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
);

const IconoUsuarios = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
);

const IconoEstudiante = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
);

const IconoNotas = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
);

const IconoClase = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" /></svg>
);

const IconoAcademico = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
);

export const MenuLateral = () => {
    // Todas las opciones para el Sidebar (Escritorio)
    const opcionesDesktop = [
        { path: '/', label: 'Inicio', icon: <IconoDashboard /> },
        { path: '/notas', label: 'Mis Notas', icon: <IconoNotas /> },
        { path: '/asistencia', label: 'Asistencia', icon: <IconoAcademico /> },
        { path: '/matriculas', label: 'Matrículas', icon: <IconoUsuarios /> },
        { path: '/estudiantes', label: 'Estudiantes', icon: <IconoEstudiante /> },
        { path: '/materias', label: 'Materias', icon: <IconoLibro /> },
        { path: '/clases', label: 'Clases', icon: <IconoClase /> },
        { path: '/periodos', label: 'Periodos', icon: <IconoCalendario /> },
    ];

    // Opciones simplificadas para el Bottom Nav (Móvil)
    const opcionesMobile = [
        { path: '/', label: 'Inicio', icon: <IconoDashboard /> },
        { path: '/notas', label: 'Notas', icon: <IconoNotas /> },
        { path: '/matriculas', label: 'Matrícula', icon: <IconoUsuarios /> },
        { path: '/academico', label: 'Academia', icon: <IconoAcademico /> },
    ];

    return (
        <>
            <header className={styles.topBar}>
                <div className={styles.logoTopBar}>
                    <div className={styles.miniLogo}>A</div>
                    <span>Academy<span className={styles.purpura}>Pro</span></span>
                </div>
            </header>

            <aside className={styles.sidebar}>
                <div className={styles.sidebarContent}>
                    <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                         <div className={styles.logoTopBar}>
                            <div className={styles.miniLogo}>A</div>
                            <span>Academy<span className={styles.purpura}>Pro</span></span>
                        </div>
                    </div>
                    <nav className={styles.menuNav}>
                        {opcionesDesktop.map((op) => (
                            <NavLink
                                key={op.path}
                                to={op.path}
                                className={({ isActive }) =>
                                    `${styles.menuItem} ${isActive ? styles.activo : ''}`
                                }
                            >
                                <span className={styles.iconoContenedor}>{op.icon}</span>
                                <span className={styles.textoItem}>{op.label}</span>
                            </NavLink>
                        ))}
                    </nav>
                </div>
            </aside>

            <nav className={styles.bottomNav}>
                {opcionesMobile.map((op) => (
                    <NavLink
                        key={op.path}
                        to={op.path}
                        className={({ isActive }) =>
                            `${styles.menuItem} ${isActive ? styles.activo : ''}`
                        }
                    >
                        <span className={styles.iconoContenedor}>{op.icon}</span>
                        <span className={styles.textoItem}>{op.label}</span>
                    </NavLink>
                ))}
            </nav>
        </>
    );
};
