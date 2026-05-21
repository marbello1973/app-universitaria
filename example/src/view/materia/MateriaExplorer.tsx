import { useState, useEffect } from "react";
import { Materia } from "../../type.tsx";
import { MateriaCard } from "../../componentes/index.tsx";
import styles from "./MateriaExplorer.module.css";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router-dom";

export default function MateriaExplorer() {
    const [busqueda, setBusqueda] = useState("");
    const [materias, setMaterias] = useState<Materia[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        cargarMaterias();
    }, []);

    const cargarMaterias = async () => {
        setIsLoading(true);
        try {
            const result = await invoke<Materia[]>("obtener_materia_handler_command", { item: busqueda || null });
            setMaterias(result);
        } catch (error) {
            console.error("Error al cargar materias:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(cargarMaterias, 300);
        return () => clearTimeout(timeoutId);
    }, [busqueda]);

    return (
        <div className={styles.explorerContainer}>
            <header className={styles.headerTop}>
                <h2>Gestión de Materias</h2>
                <button
                    className={styles.btnCrear}
                    onClick={() => navigate("/materias/nueva")}
                >
                    + Nueva Materia
                </button>
            </header>
            
            <div className={styles.searchSection}>
                <input
                    type="text"
                    placeholder="Buscar materia por nombre o código..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className={styles.searchInput}
                />
            </div>

            <div className={styles.listSection}>
                <header className={styles.listHeader}>
                    <h4>Listado de Materias</h4>
                    <span className={styles.countBadge}>{materias.length} registradas</span>
                </header>

                <div className={styles.grid}>
                    {materias.map(m => (
                        <MateriaCard
                            key={m.id}
                            materia={m}
                            onEliminar={cargarMaterias}
                        />
                    ))}
                </div>

                {!isLoading && materias.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                        <p>No se encontraron materias.</p>
                        <button 
                            onClick={() => navigate("/materias/nueva")}
                            style={{ background: 'none', border: 'none', color: '#a855f7', cursor: 'pointer', textDecoration: 'underline' }}
                        >
                            Crear mi primera materia
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
