import { useState } from "react";
import { ClaseDisponible } from "../../../type";
import styles from "./ClaseCard.module.css";
import Card, { CardHeader, CardBody, CardFooter } from "../../../view/card/Card.tsx";
import { AsistenciaModal } from "../../index";
import { ChatPopup } from "../../chat/StudentChat.tsx";

interface ClaseCardProps {
    clase: ClaseDisponible;
}

export default function ClaseCard({ clase }: ClaseCardProps) {
    const [isAsistenciaOpen, setIsAsistenciaOpen] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const irAlDetalle = () => {
        // Para implementar después
    };

    const porcentajeOcupacion = clase.cupo_maximo && clase.cupo_maximo > 0 
        ? ((clase.cupo_actual || 0) / clase.cupo_maximo) * 100 
        : 0;

    return (
        <>
            <Card onClick={irAlDetalle}>
                <CardHeader>
                    <div>
                        <h3 className={styles.titulo}>{clase.materia_nombre}</h3>
                        <div className={styles.subtitulo}>{clase.instructor}</div>
                    </div>
                    <span className={styles.periodoTag}>
                        {clase.periodo_nombre}
                    </span>
                </CardHeader>

                <CardBody>
                    <div className={styles.infoContainer}>
                        <div className={styles.infoRow}>
                            <div className={styles.infoItem}>
                                <span className={styles.label}>Grupo:</span>
                                <span>{clase.grupo}</span>
                            </div>
                            <div className={styles.infoItem}>
                                <span className={styles.label}>Aula:</span>
                                <span>{clase.aula || "N/A"}</span>
                            </div>
                        </div>

                        <div className={styles.cupoContainer}>
                            <div className={styles.cupoLabel}>
                                <span>Cupos: {clase.cupo_actual} / {clase.cupo_maximo}</span>
                                <span>{Math.round(porcentajeOcupacion)}%</span>
                            </div>
                            <div className={styles.progressBar}>
                                <div 
                                    className={styles.progressFill} 
                                    style={{ width: `${Math.min(porcentajeOcupacion, 100)}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </CardBody>
                <CardFooter>
                    <div className={styles.footerActions}>
                        <button 
                            className={styles.actionBtn}
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsAsistenciaOpen(true);
                            }}
                        >
                            <IconCheck /> Asistencia
                        </button>
                        <button 
                            className={styles.actionBtn}
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsChatOpen(true);
                            }}
                        >
                            <IconChat /> Chat
                        </button>
                    </div>
                </CardFooter>
            </Card>

            <AsistenciaModal 
                isOpen={isAsistenciaOpen}
                onClose={() => setIsAsistenciaOpen(false)}
                claseId={clase.id}
                materiaNombre={clase.materia_nombre}
            />

            <ChatPopup 
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
                topic={`clase-${clase.id}`}
            />
        </>
    );
}

const IconCheck = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
);

const IconChat = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
);
