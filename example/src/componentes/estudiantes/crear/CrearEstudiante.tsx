import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router-dom";
import styles from "./CrearEstudiante.module.css";

export default function CrearEstudiante() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre: "",
        codigo: "",
        email: "",
        telefono: "",
        direccion: "",
        fecha_nacimiento: "",
        estado: true
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await invoke("crear_estudiante_handler_command", { 
                estudiante: {
                    ...formData,
                    id: "", // Se genera en el repositorio
                    fecha_registro: new Date().toISOString(),
                    created_at: "", // Se genera en la BD
                    updated_at: ""  // Se genera en la BD
                } 
            });
            navigate("/estudiantes");
        } catch (error) {
            console.error("Error al crear estudiante:", error);
            alert("Error al crear estudiante");
        }
    };

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Registrar Nuevo Estudiante</h2>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.fieldGroup}>
                    <label>Nombre Completo</label>
                    <input 
                        type="text" 
                        name="nombre" 
                        value={formData.nombre} 
                        onChange={handleChange} 
                        required 
                        className={styles.input}
                    />
                </div>

                <div className={styles.row}>
                    <div className={styles.fieldGroup}>
                        <label>Código</label>
                        <input 
                            type="text" 
                            name="codigo" 
                            value={formData.codigo} 
                            onChange={handleChange} 
                            required 
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.fieldGroup}>
                        <label>Email</label>
                        <input 
                            type="email" 
                            name="email" 
                            value={formData.email} 
                            onChange={handleChange} 
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.row}>
                    <div className={styles.fieldGroup}>
                        <label>Teléfono</label>
                        <input 
                            type="text" 
                            name="telefono" 
                            value={formData.telefono} 
                            onChange={handleChange} 
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.fieldGroup}>
                        <label>Fecha de Nacimiento</label>
                        <input 
                            type="date" 
                            name="fecha_nacimiento" 
                            value={formData.fecha_nacimiento} 
                            onChange={handleChange} 
                            className={styles.input}
                        />
                    </div>
                </div>
                
                <div className={styles.fieldGroup}>
                    <label>Dirección</label>
                    <input 
                        type="text" 
                        name="direccion" 
                        value={formData.direccion} 
                        onChange={handleChange} 
                        className={styles.input}
                    />
                </div>

                <div className={styles.actions}>
                    <button type="button" onClick={() => navigate("/estudiantes")} className={styles.btnCancel}>
                        Cancelar
                    </button>
                    <button type="submit" className={styles.btnSubmit}>
                        Guardar
                    </button>
                </div>
            </form>
        </div>
    );
}
