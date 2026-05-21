import { useState } from "react";
import styles from "./DeleteMatricula.module.css";
import { invoke } from "@tauri-apps/api/core";

interface DeleteMatriculaProps {
    id: string;
    estudianteNombre: string;
    materiaNombre: string;
    onDeleted: () => void;
}

export function DeleteMatricula({ id, estudianteNombre, materiaNombre, onDeleted }: DeleteMatriculaProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleDelete = async () => {
        setIsLoading(true);
        try {
            await invoke("eliminar_matricula_handler_command", { id });
            setIsModalOpen(false);
            onDeleted();
        } catch (error) {
            console.error("Error al eliminar matrícula:", error);
            alert("Error al eliminar matrícula");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <button 
                className={styles.deleteBtn}
                onClick={(e) => {
                    e.stopPropagation();
                    setIsModalOpen(true);
                }}
                title="Eliminar matrícula"
            >
                <IconTrash />
            </button>

            {isModalOpen && (
                <div className={styles.overlay} onClick={() => setIsModalOpen(false)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <h3 className={styles.title}>Confirmar eliminación</h3>
                        <p className={styles.message}>
                            ¿Estás seguro que deseas eliminar la matrícula de <strong>"{estudianteNombre}"</strong> en <strong>"{materiaNombre}"</strong>?
                        </p>
                        <p className={styles.warning}>Esta acción no se puede deshacer.</p>
                        <div className={styles.actions}>
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className={styles.cancelButton}
                                disabled={isLoading}
                            >
                                Cancelar
                            </button>
                            <button 
                                onClick={handleDelete}
                                className={styles.deleteButton}
                                disabled={isLoading}
                            >
                                {isLoading ? "Eliminando..." : "Eliminar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

const IconTrash = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
);
