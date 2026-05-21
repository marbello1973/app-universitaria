import { MatriculaDetallada } from "../../../type";
import styles from "./MatriculaCard.module.css";
import Card, { CardHeader, CardBody, CardFooter } from "../../../view/card/Card.tsx";
import { DeleteMatricula } from "../eliminar/DeleteMatricula.tsx";

interface MatriculaCardProps {
    matricula: MatriculaDetallada;
    onEliminar?: () => void;
}

export default function MatriculaCard({ matricula, onEliminar }: MatriculaCardProps) {
    
    const getTipoClase = (tipo?: string | null) => {
        if (!tipo) return styles.regular;
        return styles[tipo as keyof typeof styles] || styles.regular;
    };

    return (
        <Card>
            <CardHeader>
                <div>
                    <h3 className={styles.titulo}>{matricula.estudiante_nombre}</h3>
                    <div className={styles.subtitulo}>{matricula.estudiante_codigo}</div>
                </div>
                <span className={`${styles.badge} ${getTipoClase(matricula.tipo_matricula)}`}>
                    {matricula.tipo_matricula?.toUpperCase() || "REGULAR"}
                </span>
            </CardHeader>

            <CardBody>
                <div className={styles.infoContainer}>
                    <div className={styles.infoRow}>
                        <div className={styles.infoItem}>
                            <span className={styles.label}>Materia:</span>
                            <span>{matricula.materia_nombre}</span>
                        </div>
                    </div>
                    <div className={styles.infoRow}>
                        <div className={styles.infoItem}>
                            <span className={styles.label}>Instructor:</span>
                            <span>{matricula.instructor}</span>
                        </div>
                        <span className={styles.periodoTag}>{matricula.periodo_nombre}</span>
                    </div>
                    <div className={styles.infoRow}>
                         <div className={styles.infoItem}>
                            <span className={styles.label}>Grupo:</span>
                            <span>{matricula.grupo}</span>
                        </div>
                        <div className={styles.infoItem}>
                            <span className={styles.label}>Fecha:</span>
                            <span>{new Date(matricula.fecha_matricula).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            </CardBody>
            <CardFooter style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <DeleteMatricula
                    id={matricula.id}
                    estudianteNombre={matricula.estudiante_nombre}
                    materiaNombre={matricula.materia_nombre}
                    onDeleted={() => {
                        if (onEliminar) onEliminar();
                    }}
                />
            </CardFooter>
        </Card>
    );
}
