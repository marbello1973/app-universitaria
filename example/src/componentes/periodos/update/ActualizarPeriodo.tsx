import styles from "./ActualizarPeriodo.module.css";
import { invoke } from "@tauri-apps/api/core";
import React, { useState } from "react";
import { Periodo } from "../../../type";

interface ActualizarPeriodoProps {
    periodoInicial: Periodo;
    onSuccess?: () => void;
}

const ActualizarPeriodo = ({
    periodoInicial,
    onSuccess,
}: ActualizarPeriodoProps) => {
    const [periodoToUpdate, setPeriodoToUpdate] =
        useState<Periodo>(periodoInicial);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{
        text: string;
        isError: boolean;
    } | null>(null);

    const handlerUpdate = async () => {
        setIsSubmitting(true);
        setMessage(null);
        try {
            const result = await invoke("update_periodo_handler_command", {
                periodo: periodoToUpdate,
            });
            console.log("Periodo actualizado: ", result);
            setMessage({ text: "¡Periodo actualizado con éxito!", isError: false });
            if (onSuccess) onSuccess();
        } catch (error) {
            setMessage({ text: `Error: ${error}`, isError: true });
            console.error("Error updating period:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
    ) => {
        const { name, value } = e.target;
        setPeriodoToUpdate((prev) => ({
            ...prev,
            [name]: name === "estado" ? value === "true" || value === "1" : value,
        }));
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h2>Editar Periodo</h2>
                <p className={styles.idText}>ID: {periodoToUpdate.id}</p>
            </header>

            <div className={styles.formGrid}>
                <div className={styles.inputGroup}>
                    <label>Nombre del Periodo</label>
                    <input
                        type="text"
                        name="nombre"
                        value={periodoToUpdate.nombre}
                        onChange={handleChange}
                        placeholder="Ej. 2026-1"
                    />
                </div>

                <div className={styles.inputGroup}>
                    <label>Estado</label>
                    <select
                        name="estado"
                        value={periodoToUpdate.estado ? "1" : "0"}
                        onChange={handleChange}
                    >
                        <option value="1">Activo</option>
                        <option value="0">Inactivo / Cerrado</option>
                    </select>
                </div>

                <div className={styles.inputGroup}>
                    <label>Fecha de Inicio</label>
                    <input
                        type="date"
                        name="fecha_inicio"
                        value={periodoToUpdate.fecha_inicio}
                        onChange={handleChange}
                    />
                </div>

                <div className={styles.inputGroup}>
                    <label>Fecha de Finalización</label>
                    <input
                        type="date"
                        name="fecha_fin"
                        value={periodoToUpdate.fecha_fin}
                        onChange={handleChange}
                    />
                </div>

                <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
                    <label>Observaciones</label>
                    <textarea
                        name="observaciones"
                        value={periodoToUpdate.observaciones || ""}
                        onChange={handleChange}
                        placeholder="Notas adicionales sobre este periodo..."
                        rows={4}
                    />
                </div>
            </div>

            <div className={styles.footer}>
                {message && (
                    <span
                        className={message.isError ? styles.errorMsg : styles.successMsg}
                    >
                        {message.text}
                    </span>
                )}
                <button
                    className={styles.btnUpdate}
                    onClick={handlerUpdate}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Guardando..." : "Guardar Cambios"}
                </button>
            </div>
        </div>
    );
};

export default ActualizarPeriodo;
