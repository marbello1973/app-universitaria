import { invoke } from "@tauri-apps/api/core";
import styles from "./DeleteMateria.module.css";
import { useState } from "react";

interface DeleteMateriaProps {
    id: string;
    nombre: string;
    onDeleted: () => void;
}

export const DeleteMateria = ({
    id,
    nombre,
    onDeleted,
}: DeleteMateriaProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        const DELETE: string = "eliminar_materia_handler_command";
        setIsDeleting(true);
        try {
            await invoke(DELETE/*"eliminar_materia_handler_command"*/, { id: id });
            setIsModalOpen(false);
            onDeleted();
        } catch (error) {
            const msj = typeof error === "object" ? JSON.stringify(error) : error;
            console.error("Error al eliminar:", error);
            alert(`No se pudo eliminar la materia ${msj}`);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <>
            <button
                className={styles.btnOpenDelete}
                onClick={() => setIsModalOpen(true)}
                title="Eliminar Materia"
            >
                <IconTrash />
                Eliminar Materia
            </button>

            {isModalOpen && (
                <div className={styles.overlay}>
                    <div className={styles.modal}>
                        <div className={styles.iconContainer}>
                            <IconWarning />
                        </div>
                        <h2 className={styles.title}>¿Eliminar Materia?</h2>
                        <p className={styles.description}>
                            Estás a punto de borrar <strong>{nombre}</strong>. Esta acción no se puede deshacer.
                        </p>

                        <div className={styles.actions}>
                            <button
                                className={styles.btnCancel}
                                onClick={() => setIsModalOpen(false)}
                                disabled={isDeleting}
                            >
                                Cancelar
                            </button>
                            <button
                                className={styles.btnDelete}
                                onClick={handleDelete}
                                disabled={isDeleting}
                            >
                                {isDeleting ? "Eliminando..." : "Eliminar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );

}


// Iconos minimalistas
const IconTrash = () => (
    <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M3 6h18" />
        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
);

const IconWarning = () => (
    <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ef4444"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
);
