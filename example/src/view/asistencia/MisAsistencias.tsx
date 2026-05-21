import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { AsistenciaDetallada, Estudiante } from "../../type";
import styles from "./MisAsistencias.module.css";

export default function MisAsistencias() {
    const [asistencias, setAsistencias] = useState<AsistenciaDetallada[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const estudianteLocal = useMemo(() => {
        const saved = localStorage.getItem("estudiante_pro");
        return saved ? JSON.parse(saved) : null;
    }, []);

    useEffect(() => {
        if (estudianteLocal) {
            cargarAsistencias();
        } else {
            setIsLoading(false);
            setError("No se ha configurado el perfil del estudiante.");
        }
    }, [estudianteLocal]);

    const cargarAsistencias = async () => {
        setIsLoading(true);
        try {
            // 1. Buscar al estudiante por su código para obtener su ID real
            const estudiantes = await invoke<Estudiante[]>("obtener_estudiante_handler_command", { 
                item: estudianteLocal.codigo 
            });
            
            const estudianteReal = estudiantes.find(e => e.codigo === estudianteLocal.codigo);
            
            if (!estudianteReal) {
                setError("No se encontró registro oficial para este código.");
                return;
            }

            // 2. Obtener su historial de asistencias
            const result = await invoke<AsistenciaDetallada[]>("obtener_asistencia_estudiante_handler_command", {
                estudianteId: estudianteReal.id
            });
            
            setAsistencias(result.sort((a, b) => b.fecha.localeCompare(a.fecha)));
        } catch (err) {
            console.error("Error al cargar asistencias:", err);
            setError("Error de conexión con la base de datos.");
        } finally {
            setIsLoading(false);
        }
    };

    const stats = useMemo(() => {
        if (asistencias.length === 0) return { p: 0, t: 0, a: 0, e: 0 };
        return {
            p: asistencias.filter(a => a.estado === 'presente').length,
            t: asistencias.filter(a => a.estado === 'tarde').length,
            a: asistencias.filter(a => a.estado === 'ausente').length,
            e: asistencias.filter(a => a.estado === 'excusa').length,
            total: asistencias.length
        };
    }, [asistencias]);

    if (isLoading) return <div className={styles.container}>Cargando historial...</div>;
    if (error) return <div className={styles.container}><div className={styles.emptyState}>{error}</div></div>;

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h2 className={styles.title}>Mi Historial de Asistencia</h2>
                <span className={styles.statLabel}>{estudianteLocal.nombre} ({estudianteLocal.codigo})</span>
            </header>

            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <span className={styles.statValue}>{stats.p}</span>
                    <span className={styles.statLabel}>Presente</span>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statValue}>{stats.t}</span>
                    <span className={styles.statLabel}>Tarde</span>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statValue}>{stats.a}</span>
                    <span className={styles.statLabel}>Ausente</span>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statValue}>{stats.e}</span>
                    <span className={styles.statLabel}>Excusa</span>
                </div>
            </div>

            <div className={styles.listSection}>
                {asistencias.length === 0 ? (
                    <div className={styles.emptyState}>No tienes registros de asistencia todavía.</div>
                ) : (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Materia</th>
                                <th>Fecha</th>
                                <th>Instructor</th>
                                <th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {asistencias.map((a, idx) => (
                                <tr key={idx}>
                                    <td className={styles.materiaName}>{a.materia_nombre}</td>
                                    <td className={styles.fecha}>{a.fecha}</td>
                                    <td>{a.clase_instructor}</td>
                                    <td>
                                        <span className={`${styles.statusBadge} ${styles[a.estado]}`}>
                                            {a.estado}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
