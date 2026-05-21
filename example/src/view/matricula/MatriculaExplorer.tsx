import { useState, useEffect } from "react";
import { MatriculaDetallada } from "../../type.tsx";
import MatriculaCard from "../../componentes/matriculas/card/MatriculaCard.tsx";
import styles from "./MatriculaExplorer.module.css";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router-dom";

export default function MatriculaExplorer() {
    const [matriculas, setMatriculas] = useState<MatriculaDetallada[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        cargarMatriculas();
    }, []);

    const cargarMatriculas = async () => {
        try {
            const result = await invoke<MatriculaDetallada[]>("obtener_matriculas_detalladas_handler_command");
            setMatriculas(result);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className={styles.explorerContainer}>
            <header className={styles.headerTop}>
                <h2>Gestión de Matrículas</h2>
                <button
                    className={styles.btnCrear}
                    onClick={() => navigate("/matriculas/nueva")}
                >
                    + Nueva Matrícula
                </button>
            </header>
            
            <div className={styles.listSection}>
                <header className={styles.listHeader}>
                    <h4>Matrículas Recientes</h4>
                    <span className={styles.countBadge}>{matriculas.length}</span>
                </header>

                <div className={styles.grid}>
                    {matriculas.map(m => (
                        <MatriculaCard
                            key={m.id}
                            matricula={m}
                            onEliminar={cargarMatriculas}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
