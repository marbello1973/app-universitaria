import { useLocation, useNavigate } from "react-router-dom";
import { Materia } from "../../../type";
import styles from "./MateriaDetalle.module.css";
import { DeleteMateria, ActualizarMateria } from "../../index.tsx";
import { useState } from "react";

export default function MateriaDetalle() {
    const location = useLocation();
    const navigate = useNavigate();
    
    // Usamos el estado inicial de location, pero lo guardamos en un estado local para reflejar cambios
    const [materia, setMateria] = useState<Materia | null>(location.state?.materia as Materia || null);
    const [isEditing, setIsEditing] = useState(false);

    if (!materia) {
        return (
            <div className={styles.errorContainer}>
                <h2>No se encontró la información de la materia.</h2>
                <button onClick={() => navigate(-1)} className={styles.btnVolver}>
                    Volver
                </button>
            </div>
        );
    }

    const formatDate = (dateString: string) => {
        if (!dateString) return "No registrado";
        return new Date(dateString).toLocaleDateString();
    };

    const handleOnDelete = () => {
        navigate(-1); // Volvemos a la lista tras eliminar
    };

    const handleUpdate = (updatedMateria: Materia) => {
        setMateria(updatedMateria);
        setIsEditing(false);
    };

    if (isEditing) {
        return (
            <div className="fade-in">
                <button onClick={() => setIsEditing(false)} className={styles.btnVolver}>
                    ← Volver al Detalle
                </button>
                <ActualizarMateria 
                    materia={materia} 
                    onUpdate={handleUpdate} 
                    onCancel={() => setIsEditing(false)} 
                />
            </div>
        );
    }

    return (
        <div className="fade-in">
            <button onClick={() => navigate(-1)} className={styles.btnVolver}>
                ← Volver a la lista
            </button>

            <div className={styles.headerContenedor}>
                <div>
                    <h1 className={styles.tituloGrande}>{materia.nombre}</h1>
                    <code className={styles.idBadge}>CÓDIGO: {materia.codigo}</code>
                </div>
                <span className={`${styles.badgeStatus} ${materia.estado ? styles.activo : styles.inactivo}`}>
                    {materia.estado ? "ACTIVA" : "INACTIVA"}
                </span>
            </div>

            <div className={styles.gridDetalles}>
                {/* Panel de Clasificación */}
                <div className={styles.panelInfo}>
                    <h3>📚 Clasificación</h3>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Especialidad:</span>
                        <span className={styles.valor}>{materia.especialidad}</span>
                    </div>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Semestre:</span>
                        <span className={styles.valor}>{materia.semestre ?? "N/A"}º</span>
                    </div>
                </div>

                {/* Panel de Carga Académica */}
                <div className={styles.panelInfo}>
                    <h3>📊 Carga Académica</h3>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Créditos:</span>
                        <span className={styles.valor}>{materia.creditos}</span>
                    </div>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Horas Teóricas:</span>
                        <span className={styles.valor}>{materia.horas_teoricas ?? 0}h</span>
                    </div>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Horas Prácticas:</span>
                        <span className={styles.valor}>{materia.horas_practicas ?? 0}h</span>
                    </div>
                </div>

                {/* Panel de Auditoría (Fechas del Rust struct) */}
                <div className={`${styles.panelInfo} ${styles.panelFullWidth}`}>
                    <h3>🛡️ Información de Registro</h3>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Creada:</span>
                        <span className={styles.valor}>{formatDate(materia.created_at)}</span>
                    </div>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Última actualización:</span>
                        <span className={styles.valor}>{formatDate(materia.updated_at)}</span>
                    </div>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>ID Único de Sistema:</span>
                        <span className={styles.valor} style={{ fontSize: '0.8rem', opacity: 0.7 }}>{materia.id}</span>
                    </div>
                </div>
            </div>

            <div className={styles.accionesFooter}>
                <DeleteMateria
                    id={materia.id}
                    nombre={materia.nombre}
                    onDeleted={handleOnDelete}
                />
                <button className={styles.btnEditar} onClick={() => setIsEditing(true)}>
                    ✏️ Editar Materia
                </button>
            </div>
        </div>
    );
}
