import { Estudiante } from "../../../type";
import styles from "./EstudianteCard.module.css";
import { useNavigate } from "react-router-dom";
import Card, { CardHeader, CardBody, CardFooter } from "../../../view/card/Card.tsx";
import { DeleteEstudiante } from "../eliminar/DeleteEstudiante.tsx";
import React from "react";

interface EstudianteCardProps {
    estudiante: Estudiante;
    onEliminar?: () => void;
}

export default function EstudianteCard({ estudiante, onEliminar }: EstudianteCardProps) {
    const navigate = useNavigate();

    const irAlDetalle = () => {
        navigate(`/estudiantes/detalle/${estudiante.id}`, { state: { estudiante } });
    };

    return (
        <Card onClick={irAlDetalle}>
            <CardHeader>
                <h3 className={styles.titulo}>{estudiante.nombre}</h3>
                <span className={`${styles.badge} ${estudiante.estado ? styles.activo : styles.inactivo}`}>
                    {estudiante.estado ? "Activo" : "Inactivo"}
                </span>
            </CardHeader>

            <CardBody>
                <div className={styles.infoContainer}>
                    <div className={styles.infoItem}>
                        <IconMail />
                        <div className={styles.metaInfo}>
                            <span className={styles.label}>Email</span>
                            <span className={styles.valor}>{estudiante.email || "N/A"}</span>
                        </div>
                    </div>
                </div>

                <div className={styles.idContainer}>
                    <span className={styles.label}>CÓDIGO:</span>
                    <code className={styles.idValor}>
                        {estudiante.codigo}
                    </code>
                </div>
            </CardBody>
            <CardFooter onClick={(e: React.MouseEvent) => e.stopPropagation()} style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <DeleteEstudiante
                    id={estudiante.id}
                    nombre={estudiante.nombre}
                    onDeleted={() => {
                        if (onEliminar) onEliminar();
                    }}
                />
            </CardFooter>
        </Card>
    );
}

const IconMail = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={styles.iconoPurple}>
        <rect x="2" y="4" width="20" height="16" rx="2"></rect>
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
    </svg>
);
