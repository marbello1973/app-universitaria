import { useState, useEffect } from "react";
import { ClaseDisponible } from "../../type.tsx";
import ClaseCard from "../../componentes/clases/card/ClaseCard.tsx";
import styles from "./ClaseExplorer.module.css";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router-dom";

export default function ClaseExplorer() {
    const [clases, setClases] = useState<ClaseDisponible[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        cargarClases();
    }, []);

    const cargarClases = async () => {
        try {
            // Utiliza el comando que devuelve la vista completa
            const result = await invoke<ClaseDisponible[]>("obtener_clases_disponibles_handler_command");
            setClases(result);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className={styles.explorerContainer}>
            <header className={styles.headerTop}>
                <h2>Gestión de Clases</h2>
                <button
                    className={styles.btnCrear}
                    onClick={() => navigate("/clases/nueva")}
                >
                    + Nueva Clase
                </button>
            </header>
            
            <div className={styles.listSection}>
                <header className={styles.listHeader}>
                    <h4>Clases Disponibles</h4>
                    <span className={styles.countBadge}>{clases.length}</span>
                </header>

                <div className={styles.grid}>
                    {clases.map(clase => (
                        <ClaseCard
                            key={clase.id}
                            clase={clase}
                        />
                    ))}

                </div>
            </div>
        </div>
    );
}
