import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router-dom";
import styles from "./CrearMatricula.module.css";
import { Estudiante, ClaseDisponible } from "../../../type";

export default function CrearMatricula() {
    const navigate = useNavigate();
    const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
    const [clases, setClases] = useState<ClaseDisponible[]>([]);
    
    const [formData, setFormData] = useState({
        estudiante_id: "",
        clase_id: "",
        tipo_matricula: "regular",
        observaciones: "",
        estado: true
    });

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            const [estudiantesRes, clasesRes] = await Promise.all([
                invoke<Estudiante[]>("obtener_estudiante_handler_command", { item: null }),
                invoke<ClaseDisponible[]>("obtener_clases_disponibles_handler_command")
            ]);
            setEstudiantes(estudiantesRes);
            setClases(clasesRes);
        } catch (error) {
            console.error("Error cargando datos:", error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const matriculaData = {
                id: "", // El backend lo sobreescribe pero es necesario para el struct
                estudiante_id: formData.estudiante_id,
                clase_id: formData.clase_id,
                fecha_matricula: new Date().toISOString(),
                estado: formData.estado,
                tipo_matricula: formData.tipo_matricula || "regular",
                observaciones: formData.observaciones || null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            await invoke("crear_matricula_handler_command", { 
                matricula: matriculaData
            });
            navigate("/matriculas");
        } catch (error: any) {
            console.error("Error al realizar matrícula:", error);
            
            // Extraer mensaje del objeto de error de Tauri/Rust
            const errorMsg = error?.message || (typeof error === 'string' ? error : JSON.stringify(error));
            alert("Error al realizar matrícula: " + errorMsg);
        }
    };

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Nueva Matrícula</h2>
            <form onSubmit={handleSubmit} className={styles.form}>
                
                <div className={styles.fieldGroup}>
                    <label>Estudiante</label>
                    <select 
                        name="estudiante_id" 
                        value={formData.estudiante_id} 
                        onChange={handleChange} 
                        required 
                        className={styles.select}
                    >
                        <option value="">Seleccione un estudiante...</option>
                        {estudiantes.map(e => (
                            <option key={e.id} value={e.id}>{e.nombre} ({e.codigo})</option>
                        ))}
                    </select>
                </div>

                <div className={styles.fieldGroup}>
                    <label>Clase / Materia</label>
                    <select 
                        name="clase_id" 
                        value={formData.clase_id} 
                        onChange={handleChange} 
                        required 
                        className={styles.select}
                    >
                        <option value="">Seleccione una clase...</option>
                        {clases.map(c => (
                            <option key={c.id} value={c.id}>
                                {c.materia_nombre} - {c.instructor} ({c.grupo}) - {c.periodo_nombre}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.fieldGroup}>
                    <label>Tipo de Matrícula</label>
                    <select 
                        name="tipo_matricula" 
                        value={formData.tipo_matricula} 
                        onChange={handleChange} 
                        className={styles.select}
                    >
                        <option value="regular">Regular</option>
                        <option value="repite">Repite</option>
                        <option value="homologacion">Homologación</option>
                    </select>
                </div>

                <div className={styles.fieldGroup}>
                    <label>Observaciones</label>
                    <textarea 
                        name="observaciones" 
                        value={formData.observaciones} 
                        onChange={handleChange} 
                        className={styles.input}
                        rows={3}
                        placeholder="Opcional..."
                    />
                </div>

                <div className={styles.actions}>
                    <button type="button" onClick={() => navigate("/matriculas")} className={styles.btnCancel}>
                        Cancelar
                    </button>
                    <button type="submit" className={styles.btnSubmit}>
                        Confirmar Matrícula
                    </button>
                </div>
            </form>
        </div>
    );
}
