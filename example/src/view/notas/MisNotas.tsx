import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import styles from "./MisNotas.module.css";
import { MatriculaDetallada, NotaEstudiante } from "../../type.tsx";
import { useNavigate } from "react-router-dom";

export default function MisNotas() {
    const [matriculas, setMatriculas] = useState<MatriculaDetallada[]>([]);
    const [notas, setNotas] = useState<NotaEstudiante[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        setIsLoading(true);
        try {
            const [matriculasRes, notasRes] = await Promise.all([
                invoke<MatriculaDetallada[]>("obtener_matriculas_detalladas_handler_command"),
                invoke<NotaEstudiante[]>("obtener_notas_estudiante_handler_command", { estudianteId: null })
            ]);
            setMatriculas(matriculasRes);
            setNotas(notasRes);
        } catch (error) {
            console.error("Error al cargar notas:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Calcular promedios por matricula
    const resumenMaterias = useMemo(() => {
        return matriculas.map(m => {
            const notasMateria = notas.filter(n => n.materia_codigo === m.materia_codigo);
            const promedio = notasMateria.reduce((acc, n) => acc + n.nota_ponderada, 0);
            return {
                ...m,
                promedio: parseFloat(promedio.toFixed(2)),
                tieneNotas: notasMateria.length > 0
            };
        });
    }, [matriculas, notas]);

    // Calcular promedio general
    const promedioGeneral = useMemo(() => {
        const materiasConNotas = resumenMaterias.filter(r => r.tieneNotas);
        if (materiasConNotas.length === 0) return 0;
        const suma = materiasConNotas.reduce((acc, r) => acc + r.promedio, 0);
        return parseFloat((suma / materiasConNotas.length).toFixed(2));
    }, [resumenMaterias]);

    return (
        <div className={styles.container}>
            <header className={styles.headerSummary}>
                <div className={styles.summaryText}>
                    <h2>Mis Calificaciones</h2>
                    <p>{resumenMaterias.length} Materias inscritas</p>
                </div>
                <div className={styles.gpaCircle}>
                    <span className={styles.gpaValue}>{promedioGeneral || "---"}</span>
                    <span className={styles.gpaLabel}>PROMEDIO</span>
                </div>
            </header>

            <div className={styles.subjectsGrid}>
                {resumenMaterias.map(m => (
                    <div 
                        key={m.id} 
                        className={styles.subjectCard}
                        onClick={() => navigate(`/notas/detalle/${m.id}`, { state: { matricula: m } })}
                    >
                        <div className={styles.subjectInfo}>
                            <h4>{m.materia_nombre}</h4>
                            <p>{m.instructor} • {m.materia_codigo}</p>
                        </div>
                        <div className={`${styles.gradeBadge} ${m.promedio === 0 ? styles.neutral : m.promedio >= 3 ? styles.pass : styles.fail}`}>
                            {m.promedio.toFixed(1)}
                        </div>
                    </div>
                ))}
                
                {!isLoading && matriculas.length === 0 && (
                    <p style={{ textAlign: 'center', color: '#94a3b8', padding: '40px', gridColumn: '1 / -1' }}>
                        No tienes materias matriculadas aún.
                    </p>
                )}
            </div>
        </div>
    );
}
