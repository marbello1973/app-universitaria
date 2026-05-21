import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import styles from "./AsistenciaModal.module.css";
import { AsistenciaDetallada } from "../../type";

interface AsistenciaModalProps {
    isOpen: boolean;
    onClose: () => void;
    claseId: string;
    materiaNombre: string;
}

export default function AsistenciaModal({ isOpen, onClose, claseId, materiaNombre }: AsistenciaModalProps) {
    const [alumnos, setAlumnos] = useState<AsistenciaDetallada[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [fechaSeleccionada, setFechaSeleccionada] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        if (isOpen && claseId) {
            cargarAlumnos();
        }
    }, [isOpen, claseId, fechaSeleccionada]);

    const cargarAlumnos = async () => {
        setIsLoading(true);
        try {
            const result = await invoke<AsistenciaDetallada[]>("obtener_asistencia_clase_fecha_handler_command", {
                claseId,
                fecha: fechaSeleccionada
            });
            setAlumnos(result);
        } catch (error) {
            console.error("Error al cargar alumnos para asistencia:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAsistencia = async (matriculaId: string, nuevoEstado: string) => {
        try {
            // Actualización optimista en el UI
            setAlumnos(prev => prev.map(a => 
                a.matricula_id === matriculaId ? { ...a, estado: nuevoEstado as any } : a
            ));

            await invoke("registrar_asistencia_handler_command", {
                asistencia: {
                    id: "",
                    matricula_id: matriculaId,
                    fecha: fechaSeleccionada,
                    estado: nuevoEstado,
                    observaciones: null,
                    created_at: "",
                    updated_at: ""
                }
            });
        } catch (error) {
            console.error("Error al registrar asistencia:", error);
            alert("Error al guardar asistencia");
            cargarAlumnos(); // Revertir cambios si falla
        }
    };

    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <header className={styles.header}>
                    <h2>Control de Asistencia</h2>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <IconX />
                    </button>
                </header>

                <div className={styles.content}>
                    <div className={styles.claseInfo}>
                        <span className={styles.materiaName}>{materiaNombre}</span>
                        <div className={styles.fechaSelector}>
                            <label htmlFor="fecha">Fecha:</label>
                            <input 
                                type="date" 
                                id="fecha"
                                value={fechaSeleccionada}
                                onChange={(e) => setFechaSeleccionada(e.target.value)}
                                className={styles.inputFecha}
                            />
                        </div>
                    </div>
...

                    <div className={styles.listaAlumnos}>
                        {isLoading ? (
                            <p>Cargando lista de estudiantes...</p>
                        ) : alumnos.length === 0 ? (
                            <p>No hay estudiantes matriculados en esta clase.</p>
                        ) : (
                            alumnos.map(a => (
                                <div key={a.matricula_id} className={styles.alumnoRow}>
                                    <div className={styles.alumnoInfo}>
                                        <span className={styles.alumnoNombre}>{a.estudiante_nombre}</span>
                                        <span className={styles.alumnoCodigo}>{a.estudiante_codigo}</span>
                                    </div>
                                    <div className={styles.asistenciaActions}>
                                        <button 
                                            title="Presente"
                                            className={`${styles.btnAsistencia} ${styles.presente} ${a.estado === 'presente' ? styles.active : ''}`}
                                            onClick={() => handleAsistencia(a.matricula_id, 'presente')}
                                        >
                                            P
                                        </button>
                                        <button 
                                            title="Tarde"
                                            className={`${styles.btnAsistencia} ${styles.tarde} ${a.estado === 'tarde' ? styles.active : ''}`}
                                            onClick={() => handleAsistencia(a.matricula_id, 'tarde')}
                                        >
                                            T
                                        </button>
                                        <button 
                                            title="Ausente"
                                            className={`${styles.btnAsistencia} ${styles.ausente} ${a.estado === 'ausente' ? styles.active : ''}`}
                                            onClick={() => handleAsistencia(a.matricula_id, 'ausente')}
                                        >
                                            A
                                        </button>
                                        <button 
                                            title="Excusa"
                                            className={`${styles.btnAsistencia} ${styles.excusa} ${a.estado === 'excusa' ? styles.active : ''}`}
                                            onClick={() => handleAsistencia(a.matricula_id, 'excusa')}
                                        >
                                            E
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <footer className={styles.footer}>
                    <button className={styles.btnFinalizar} onClick={onClose}>
                        Finalizar Registro
                    </button>
                </footer>
            </div>
        </div>
    );
}

const IconX = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);
