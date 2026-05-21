import { useLocation, useNavigate } from "react-router-dom";
import { Periodo } from "../../../type";
import styles from "./PeriodoDetalle.module.css";
import { DeletePeriodo, ActualizarPeriodo } from "../../index.tsx";
import { useState } from "react";

export default function PeriodoDetalle() {
    const location = useLocation();
    const navigate = useNavigate();

    // Editando el periodo
    const [isEditing, setIsEditing] = useState(false);

    // Recuperamos el periodo que pasamos desde la tarjeta
    const periodo = location.state?.periodo as Periodo;

    if (!periodo) {
        return (
            <div className={styles.errorContainer}>
                <h2>No se encontró la información del periodo.</h2>
                <button onClick={() => navigate(-1)} className={styles.btnVolver}>
                    Volver
                </button>
            </div>
        );
    }

    const formatDate = (dateString: string | null | undefined) => {
        if (!dateString) return "No registrado";
        return new Date(dateString).toLocaleString(); // Muestra fecha y hora
    };

    const handleOnDelete = () => {
        navigate("/periodos", { replace: true });
    };

    // 4. Si estamos en modo edición, mostramos el formulario
    if (isEditing) {
        return (
            <div className="fade-in">
                <button
                    onClick={() => setIsEditing(false)}
                    className={styles.btnVolver}
                >
                    ← Cancelar Edición
                </button>
                <div style={{ marginTop: "20px" }}>
                    <ActualizarPeriodo
                        periodoInicial={periodo}
                        onSuccess={() => {
                            setIsEditing(false);
                        }}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <button onClick={() => navigate(-1)} className={styles.btnVolver}>
                ← Volver a la búsqueda
            </button>

            <div className={styles.headerContenedor}>
                <div>
                    <h1 className={styles.tituloGrande}>{periodo.nombre}</h1>
                    <code className={styles.idBadge}>ID: {periodo.id}</code>
                </div>
                <span
                    className={`${styles.badgeStatus} ${periodo.estado ? styles.activo : styles.inactivo}`}
                >
                    {periodo.estado ? "ACTIVO" : "CERRADO"}
                </span>
            </div>

            <div className={styles.gridDetalles}>
                {/* Panel de Fechas Principales */}
                <div className={styles.panelInfo}>
                    <h3>🗓️ Fechas de Operación</h3>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Inicio:</span>
                        <span className={styles.valor}>
                            {formatDate(periodo.fecha_inicio)}
                        </span>
                    </div>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Fin:</span>
                        <span className={styles.valor}>
                            {formatDate(periodo.fecha_fin)}
                        </span>
                    </div>
                </div>

                {/* Panel de Auditoría */}
                <div className={styles.panelInfo}>
                    <h3>🛡️ Información de Registro</h3>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Creado el:</span>
                        <span className={styles.valor}>
                            {formatDate(periodo.fecha_creacion)}
                        </span>
                    </div>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Actualizado:</span>
                        <span className={styles.valor}>
                            {formatDate(periodo.fecha_actualizacion)}
                        </span>
                    </div>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Creado por:</span>
                        <span className={styles.valor}>
                            {periodo.usuario_creador || "Sistema"}
                        </span>
                    </div>
                </div>

                {/* Panel de Cierre (Solo si está cerrado o tiene motivo) */}
                {(!periodo.estado || periodo.motivo_cierre) && (
                    <div className={`${styles.panelInfo} ${styles.panelAlerta}`}>
                        <h3>🔒 Detalles de Cierre</h3>
                        <div className={styles.infoRow}>
                            <span className={styles.label}>Fecha de cierre:</span>
                            <span className={styles.valor}>
                                {formatDate(periodo.fecha_cierre)}
                            </span>
                        </div>
                        <div className={styles.infoCol}>
                            <span className={styles.label}>Motivo:</span>
                            <p className={styles.textoLargo}>
                                {periodo.motivo_cierre || "No especificado"}
                            </p>
                        </div>
                    </div>
                )}

                {/* Panel de Observaciones */}
                <div className={`${styles.panelInfo} ${styles.panelFullWidth}`}>
                    <h3>📝 Observaciones</h3>
                    <p className={styles.textoLargo}>
                        {periodo.observaciones ||
                            "No hay observaciones registradas para este periodo."}
                    </p>
                </div>
            </div>

            {/* Acciones Finales */}
            <div className={styles.accionesFooter}>
                {/* <button className={styles.btnEliminar}>🗑️ Eliminar Periodo</button> */}
                <DeletePeriodo
                    id={periodo.id}
                    nombre={periodo.nombre}
                    onDeleted={handleOnDelete}
                />
                <button className={styles.btnEditar} onClick={() => setIsEditing(true)}>
                    ✏️ Editar Información
                </button>
            </div>
        </div>
    );
}
