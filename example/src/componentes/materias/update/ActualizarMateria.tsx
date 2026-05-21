import React, { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Materia } from "../../../type";
import styles from "./ActualizarMateria.module.css";

interface ActualizarMateriaProps {
    materia: Materia;
    onUpdate: (updatedMateria: Materia) => void;
    onCancel: () => void;
}

const ActualizarMateria = ({ materia, onUpdate, onCancel }: ActualizarMateriaProps) => {
    const [formData, setFormData] = useState<Materia>({ ...materia });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "number"
                ? (value === "" ? null : parseInt(value, 10))
                : type === "checkbox" 
                    ? (e.target as HTMLInputElement).checked
                    : value,
        }));
    };

    const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFormData(prev => ({
            ...prev,
            estado: e.target.value === "true"
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage(null);

        try {
            const resultado = await invoke<Materia>("actualizar_materia_handler_command", {
                materia: formData,
                id: materia.id
            });

            setMessage({ text: "¡Materia actualizada exitosamente!", isError: false });
            setTimeout(() => {
                onUpdate(resultado);
            }, 1000);

        } catch (error) {
            console.error("Error al actualizar materia:", error);
            setMessage({ text: String(error), isError: true });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2>✏️ Editar Materia</h2>
                <p>Modifica los detalles de la asignatura <strong>{materia.nombre}</strong></p>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGrid}>
                    <div className={styles.inputGroup}>
                        <label>Nombre de la Materia *</label>
                        <input
                            type="text"
                            name="nombre"
                            value={formData.nombre}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Código *</label>
                        <input
                            type="text"
                            name="codigo"
                            value={formData.codigo}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Especialidad *</label>
                        <input
                            type="text"
                            name="especialidad"
                            value={formData.especialidad}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Créditos *</label>
                        <input
                            type="number"
                            name="creditos"
                            value={formData.creditos || ""}
                            onChange={handleChange}
                            min="1"
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Semestre</label>
                        <input
                            type="number"
                            name="semestre"
                            value={formData.semestre || ""}
                            onChange={handleChange}
                            min="1"
                            max="12"
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Estado</label>
                        <select 
                            name="estado" 
                            value={String(formData.estado)} 
                            onChange={handleStatusChange}
                        >
                            <option value="true">Activa</option>
                            <option value="false">Inactiva</option>
                        </select>
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Horas Teóricas</label>
                        <input
                            type="number"
                            name="horas_teoricas"
                            value={formData.horas_teoricas || 0}
                            onChange={handleChange}
                            min="0"
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Horas Prácticas</label>
                        <input
                            type="number"
                            name="horas_practicas"
                            value={formData.horas_practicas || 0}
                            onChange={handleChange}
                            min="0"
                        />
                    </div>
                </div>

                {message && (
                    <div className={`${styles.messageBox} ${message.isError ? styles.error : styles.success}`}>
                        {message.isError ? "⚠️ " : "✅ "}
                        {message.text}
                    </div>
                )}

                <div className={styles.footer}>
                    <button
                        type="button"
                        className={styles.btnCancel}
                        onClick={onCancel}
                        disabled={isSubmitting}
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        className={styles.btnSubmit}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Actualizando..." : "Guardar Cambios"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ActualizarMateria;
