import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Estudiante, MatriculaDetallada, AsistenciaDetallada } from "../../../type";
import styles from "./EstudianteDetalle.module.css";

export default function EstudianteDetalle() {
    const location = useLocation();
    const navigate = useNavigate();
    const estudiante = (location.state?.estudiante || null) as Estudiante | null;
    const [matriculas, setMatriculas] = useState<MatriculaDetallada[]>([]);
    const [asistencias, setAsistencias] = useState<AsistenciaDetallada[]>([]);
    const [activeTab, setActiveTab] = useState<"materias" | "asistencia">("materias");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (estudiante) {
            cargarDatos();
        }
    }, [estudiante]);

    const cargarDatos = async () => {
        setIsLoading(true);
        try {
            const [matRes, asisRes] = await Promise.all([
                invoke<MatriculaDetallada[]>("obtener_matriculas_detalladas_handler_command"),
                invoke<AsistenciaDetallada[]>("obtener_asistencia_estudiante_handler_command", { 
                    estudianteId: estudiante?.id 
                })
            ]);
            
            // Filtramos localmente las matrículas para este estudiante
            setMatriculas(matRes.filter(m => m.estudiante_id === estudiante?.id));
            setAsistencias(asisRes);
        } catch (error) {
            console.error("Error al cargar datos del estudiante:", error);
        } finally {
            setIsLoading(false);
        }
    };

    if (!estudiante) return <p className={styles.loading}>Cargando perfil...</p>;

    const getEstadoColor = (estado: string) => {
        switch (estado) {
            case 'presente': return '#10b981';
            case 'ausente': return '#ef4444';
            case 'tarde': return '#f59e0b';
            case 'excusa': return '#6366f1';
            default: return '#94a3b8';
        }
    };

    return (
        <div className={styles.container}>
            <button 
                onClick={() => navigate(-1)} 
                className={styles.backBtn}
            >
                ← Volver a Estudiantes
            </button>

            <div className={styles.profileCard}>
                <div className={styles.avatar}>
                    {estudiante.nombre.charAt(0)}
                </div>
                <h2 className={styles.name}>{estudiante.nombre}</h2>
                <span className={styles.code}>{estudiante.codigo}</span>

                <div className={styles.infoGrid}>
                    <div className={styles.infoBox}>
                        <span className={styles.label}>Email</span>
                        <span className={styles.value}>{estudiante.email || "N/A"}</span>
                    </div>
                    <div className={styles.infoBox}>
                        <span className={styles.label}>Teléfono</span>
                        <span className={styles.value}>{estudiante.telefono || "N/A"}</span>
                    </div>
                    <div className={styles.infoBox}>
                        <span className={styles.label}>Dirección</span>
                        <span className={styles.value}>{estudiante.direccion || "N/A"}</span>
                    </div>
                    <div className={styles.infoBox}>
                        <span className={styles.label}>Estado</span>
                        <span className={styles.value} style={{ color: estudiante.estado ? '#10b981' : '#ef4444' }}>
                            {estudiante.estado ? "Activo" : "Inactivo"}
                        </span>
                    </div>
                </div>
            </div>

            <div className={styles.tabs}>
                <button 
                    className={`${styles.tabBtn} ${activeTab === "materias" ? styles.activeTab : ""}`}
                    onClick={() => setActiveTab("materias")}
                >
                    Materias ({matriculas.length})
                </button>
                <button 
                    className={`${styles.tabBtn} ${activeTab === "asistencia" ? styles.activeTab : ""}`}
                    onClick={() => setActiveTab("asistencia")}
                >
                    Asistencia ({asistencias.length})
                </button>
            </div>

            <div className={styles.tabContent}>
                {isLoading ? (
                    <p className={styles.loading}>Cargando información...</p>
                ) : activeTab === "materias" ? (
                    <div className={styles.matriculasList}>
                        {matriculas.map(m => (
                            <div key={m.id} className={styles.materiaItem}>
                                <div>
                                    <div className={styles.materiaNameItem}>{m.materia_nombre}</div>
                                    <div className={styles.materiaInfoItem}>{m.instructor} • Grupo {m.grupo}</div>
                                </div>
                                <div className={styles.periodoBadge}>
                                    {m.periodo_nombre}
                                </div>
                            </div>
                        ))}
                        {matriculas.length === 0 && (
                            <p className={styles.emptyMsg}>No hay matrículas registradas.</p>
                        )}
                    </div>
                ) : (
                    <div className={styles.asistenciaList}>
                        {asistencias.map(a => (
                            <div key={a.id} className={styles.asistenciaItem}>
                                <div className={styles.asisInfo}>
                                    <div className={styles.asisMateria}>{a.materia_nombre}</div>
                                    <div className={styles.asisFecha}>{a.fecha}</div>
                                </div>
                                <div 
                                    className={styles.asisEstado}
                                    style={{ 
                                        backgroundColor: `${getEstadoColor(a.estado)}20`,
                                        color: getEstadoColor(a.estado),
                                        borderColor: `${getEstadoColor(a.estado)}40`
                                    }}
                                >
                                    {a.estado.toUpperCase()}
                                </div>
                            </div>
                        ))}
                        {asistencias.length === 0 && (
                            <p className={styles.emptyMsg}>No hay registros de asistencia.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
