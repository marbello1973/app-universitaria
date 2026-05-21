import { Periodo } from "../../../type";
import styles from "./PeriodoCard.module.css";
import { useNavigate } from "react-router-dom";
import Card, { CardHeader, CardBody } from "../../../view/card/Card.tsx";

interface PeriodoCardProps {
    periodo: Periodo;
}

export default function PeriodoCard({ periodo }: PeriodoCardProps) {
    const navigate = useNavigate();

    const formatDate = (dateString: string) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const irAlDetalle = () => {
        navigate(`/periodos/detalle/${periodo.id}`, { state: { periodo } });
    };

    return (
        <Card onClick={irAlDetalle}>
            <CardHeader>
                <h3 className={styles.titulo}>{periodo.nombre}</h3>
                <span className={`${styles.badge} ${periodo.estado ? styles.activo : styles.inactivo}`}>
                    {periodo.estado ? "Activo" : "Cerrado"}
                </span>
            </CardHeader>

            <CardBody>
                <div className={styles.fechasContainer}>
                    <div className={styles.fechaItem}>
                        <IconCalendarStart />
                        <div className={styles.fechaInfo}>
                            <span className={styles.label}>Inicio</span>
                            <span className={styles.valor}>{formatDate(periodo.fecha_inicio)}</span>
                        </div>
                    </div>
                    <div className={styles.fechaDivider}>→</div>
                    <div className={styles.fechaItem}>
                        <IconCalendarEnd />
                        <div className={styles.fechaInfo}>
                            <span className={styles.label}>Fin</span>
                            <span className={styles.valor}>{formatDate(periodo.fecha_fin)}</span>
                        </div>
                    </div>
                </div>

                <div className={styles.idContainer}>
                    <span className={styles.label}>ID:</span>
                    <code className={styles.idValor} title={periodo.id}>
                        {periodo.id}
                    </code>
                </div>
            </CardBody>
        </Card>
    );
}

// Iconos SVG se mantienen aquí para que el componente sea independiente
const IconCalendarStart = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={styles.iconoFecha}>
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line>
        <line x1="3" y1="10" x2="21" y2="10"></line><path d="M8 14h.01"></path>
        <path d="M12 14h.01"></path><path d="M16 14h.01"></path>
        <path d="M8 18h.01"></path><path d="M12 18h.01"></path><path d="M16 18h.01"></path>
    </svg>
);

const IconCalendarEnd = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={styles.iconoFecha}>
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line>
        <line x1="3" y1="10" x2="21" y2="10"></line><path d="M16 14h-6"></path>
        <path d="M16 18h-6"></path><path d="M10 14l-2-2 2-2"></path>
    </svg>
);







