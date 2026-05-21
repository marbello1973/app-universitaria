import React, { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import styles from "./CrearMateria.module.css";

// 1. Esta interfaz debe coincidir exactamente con el Struct 'CrearMateria' de Rust
interface CrearMateriaPayload {
    nombre: string;
    creditos: number;
    especialidad: string;
    codigo: string;
    semestre: number | null; // Usamos null para mapear el Option<i32> de Rust
}

const CrearMateria = () => {
    // 2. Estado inicial del formulario
    const [formData, setFormData] = useState<CrearMateriaPayload>({
        nombre: "",
        creditos: 0,
        especialidad: "",
        codigo: "",
        semestre: null,
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

    // 3. Manejador de cambios genérico para inputs
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        setFormData((prev) => ({
            ...prev,
            // Si el input es de tipo número, lo parseamos a entero. Si está vacío y es semestre, mandamos null.
            [name]: type === "number"
                ? (value === "" ? null : parseInt(value, 10))
                : value,
        }));
    };

    // 4. Envío al backend (Rust)
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); // Evitamos que la página se recargue
        setIsSubmitting(true);
        setMessage(null);

        try {
            // El nombre del comando DEBE coincidir con el #[tauri::command] de Rust
            // Le pasamos el objeto bajo la llave 'materia' porque así se llama el parámetro en Rust
            const resultado = await invoke("crear_materia_handler_command", {
                materia: formData
            });

            console.log("Materia creada con éxito:", resultado);
            setMessage({ text: "¡Materia creada exitosamente!", isError: false });

            // Opcional: Limpiar el formulario tras crear
            setFormData({ nombre: "", creditos: 0, especialidad: "", codigo: "", semestre: null });

        } catch (error) {
            console.error("Error al crear materia:", error);
            setMessage({ text: String(error), isError: true }); // Mostramos el error de validación de Rust
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2>📚 Registrar Nueva Materia</h2>
                <p>Ingresa los detalles académicos de la asignatura.</p>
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
                            placeholder="Ej. Cálculo Integral"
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
                            placeholder="Ej. MAT-102"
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
                            placeholder="Ej. Ingeniería"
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
                            placeholder="Ej. 4"
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Semestre (Opcional)</label>
                        <input
                            type="number"
                            name="semestre"
                            value={formData.semestre || ""}
                            onChange={handleChange}
                            min="1"
                            max="10"
                            placeholder="Ej. 2"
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
                        type="submit"
                        className={styles.btnSubmit}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Registrando..." : "Guardar Materia"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CrearMateria;
