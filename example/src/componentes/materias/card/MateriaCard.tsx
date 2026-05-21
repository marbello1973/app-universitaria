import { Materia } from "../../../type";
import styles from "./MateriaCard.module.css";
import { useNavigate } from "react-router-dom";
import Card, { CardHeader, CardBody, CardFooter } from "../../../view/card/Card.tsx";
import { DeleteMateria } from "../eliminar/DeleteMateria.tsx";
import React from "react";

interface MateriaCardProps {
    materia: Materia;
    onEliminar?: () => void;
}

export default function MateriaCard({ materia, onEliminar }: MateriaCardProps) {
    const navigate = useNavigate();

    const irAlDetalle = () => {
        navigate(`/materias/detalle/${materia.id}`, { state: { materia } });
    };

    return (
        <Card onClick={irAlDetalle}>
            <CardHeader>
                <h3 className={styles.titulo}>{materia.nombre}</h3>
                <span className={`${styles.badge} ${materia.estado ? styles.activo : styles.inactivo}`}>
                    {materia.estado ? "Activa" : "Inactiva"}
                </span>
            </CardHeader>

            <CardBody>
                <div className={styles.infoContainer}>
                    <div className={styles.infoItem}>
                        <IconBook />
                        <div className={styles.metaInfo}>
                            <span className={styles.label}>Especialidad</span>
                            <span className={styles.valor}>{materia.especialidad}</span>
                        </div>
                    </div>

                    <div className={styles.divider}>|</div>

                    <div className={styles.infoItem}>
                        <IconStar />
                        <div className={styles.metaInfo}>
                            <span className={styles.label}>Créditos</span>
                            <span className={styles.valor}>{materia.creditos} CR</span>
                        </div>
                    </div>
                </div>

                <div className={styles.idContainer}>
                    <span className={styles.label}>CÓDIGO:</span>
                    <code className={styles.idValor}>
                        {materia.codigo}
                    </code>
                    {materia.semestre && (
                        <>
                            <span className={styles.label} style={{ marginLeft: '10px' }}>SEM:</span>
                            <span className={styles.valor}>{materia.semestre}</span>
                        </>
                    )}
                </div>
            </CardBody>
            <CardFooter onClick={(e: React.MouseEvent) => e.stopPropagation()} style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <DeleteMateria
                    id={materia.id}
                    nombre={materia.nombre}
                    onDeleted={() => {
                        if (onEliminar) onEliminar();
                    }}
                />
            </CardFooter>
        </Card>
    );
}

// Iconos SVG internos para mantener el componente autocontenido
const IconBook = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={styles.iconoPurple}>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
    </svg>
);

const IconStar = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={styles.iconoPurple}>
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
);
