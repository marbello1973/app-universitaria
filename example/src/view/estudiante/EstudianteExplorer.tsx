import { useState, useEffect } from "react";
import { Estudiante } from "../../type.tsx";
import EstudianteCard from "../../componentes/estudiantes/card/EstudianteCard.tsx";
import styles from "./EstudianteExplorer.module.css";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router-dom";

export default function EstudianteExplorer() {
    const [busqueda, setBusqueda] = useState("");
    const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        cargarEstudiantes();
    }, []);

    const cargarEstudiantes = async () => {
        try {
            const result = await invoke<Estudiante[]>("obtener_estudiante_handler_command", { item: busqueda || null });
            setEstudiantes(result);
        } catch (error) {
            console.error(error);
        }
    };

    // Filtrado en cliente si el backend no filtra por búsqueda parcial (aunque el handler parece aceptar 'item')
    // El handler `obtener_estudiante_handler_command` acepta `item: Option<String>`.
    // Si busqueda cambia, deberíamos recargar.
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            cargarEstudiantes();
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [busqueda]);

    return (
        <div className={styles.explorerContainer}>
            <header className={styles.headerTop}>
                <h2>Gestión de Estudiantes</h2>
                <button
                    className={styles.btnCrear}
                    onClick={() => navigate("/estudiantes/nuevo")}
                >
                    + Nuevo Estudiante
                </button>
            </header>
            
            <div className={styles.searchSection}>
                <input
                    type="text"
                    placeholder="Buscar estudiante por nombre o código..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className={styles.searchInput}
                />
            </div>

            <div className={styles.listSection}>
                <header className={styles.listHeader}>
                    <h4>Estudiantes Registrados</h4>
                    <span className={styles.countBadge}>{estudiantes.length}</span>
                </header>

                <div className={styles.grid}>
                    {estudiantes.map(e => (
                        <EstudianteCard
                            key={e.id}
                            estudiante={e}
                            onEliminar={cargarEstudiantes}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
