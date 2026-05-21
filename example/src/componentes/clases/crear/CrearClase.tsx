import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router-dom";
import styles from "./CrearClase.module.css";
import { Materia, Periodo, Clase } from "../../../type";

interface ItemHorario {
    id: string;
    dia_semana: number;
    hora_inicio: string;
    hora_final: string;
    salon: string;
}

export default function CrearClase() {
    const navigate = useNavigate();
    const [materias, setMaterias] = useState<Materia[]>([]);
    const [periodos, setPeriodos] = useState<Periodo[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [formData, setFormData] = useState({
        materia_id: "",
        periodo_id: "",
        instructor: "",
        grupo: "",
        aula: "",
        cupo_maximo: 30,
        estado: true
    });

    const [horarios, setHorarios] = useState<ItemHorario[]>([
        { id: crypto.randomUUID(), dia_semana: 1, hora_inicio: "08:00", hora_final: "10:00", salon: "" }
    ]);

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            const [materiasRes, periodosRes] = await Promise.all([
                invoke<Materia[]>("obtener_materia_handler_command", { item: null }),
                invoke<Periodo[]>("obtener_periodo_handler_command", { item: null })
            ]);
            setMaterias(materiasRes);
            setPeriodos(periodosRes);
        } catch (error) {
            console.error("Error cargando datos:", error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "number" ? parseInt(value) : value
        }));
    };

    const addHorario = () => {
        setHorarios([...horarios, { id: crypto.randomUUID(), dia_semana: 1, hora_inicio: "08:00", hora_final: "10:00", salon: formData.aula }]);
    };

    const removeHorario = (id: string) => {
        if (horarios.length > 1) {
            setHorarios(horarios.filter(h => h.id !== id));
        }
    };

    const updateHorario = (id: string, field: keyof ItemHorario, value: any) => {
        setHorarios(horarios.map(h => h.id === id ? { ...h, [field]: value } : h));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            // 1. Crear la Clase y obtener la respuesta con el ID real generado por el backend
            const claseCreada = await invoke<Clase>("crear_clase_handler_command", { 
                clase: {
                    ...formData,
                    id: "", // El backend lo generará
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                    cupo_actual: 0
                } 
            });

            // 2. Crear los Horarios asociados usando el ID real de la clase
            const promises = horarios.map(h => 
                invoke("crear_horario_handler_command", {
                    horario: {
                        id: "", // El backend lo generará
                        clase_id: claseCreada.id,
                        dia_semana: Number(h.dia_semana),
                        hora_inicio: h.hora_inicio,
                        hora_final: h.hora_final,
                        salon: h.salon || formData.aula || "N/A",
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    }
                })
            );

            await Promise.all(promises);
            navigate("/clases");
        } catch (error: any) {
            console.error("Error al crear clase y horarios:", error);
            const errorMsg = error?.message || (typeof error === 'string' ? error : JSON.stringify(error));
            alert("Error al guardar la programación: " + errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const diasSemana = [
        { val: 1, label: "Lunes" },
        { val: 2, label: "Martes" },
        { val: 3, label: "Miércoles" },
        { val: 4, label: "Jueves" },
        { val: 5, label: "Viernes" },
        { val: 6, label: "Sábado" },
        { val: 7, label: "Domingo" },
    ];

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Programar Nueva Clase</h2>
            <form onSubmit={handleSubmit} className={styles.form}>
                
                <div className={styles.row}>
                    <div className={styles.fieldGroup}>
                        <label>Materia</label>
                        <select 
                            name="materia_id" 
                            value={formData.materia_id} 
                            onChange={handleChange} 
                            required 
                            className={styles.select}
                        >
                            <option value="">Seleccione una materia...</option>
                            {materias.map(m => (
                                <option key={m.id} value={m.id}>{m.nombre} ({m.codigo})</option>
                            ))}
                        </select>
                    </div>
                    <div className={styles.fieldGroup}>
                        <label>Periodo</label>
                        <select 
                            name="periodo_id" 
                            value={formData.periodo_id} 
                            onChange={handleChange} 
                            required 
                            className={styles.select}
                        >
                            <option value="">Seleccione un periodo...</option>
                            {periodos.map(p => (
                                <option key={p.id} value={p.id}>{p.nombre}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className={styles.fieldGroup}>
                    <label>Instructor</label>
                    <input 
                        type="text" 
                        name="instructor" 
                        value={formData.instructor} 
                        onChange={handleChange} 
                        required 
                        className={styles.input}
                        placeholder="Nombre del profesor"
                    />
                </div>

                <div className={styles.row}>
                    <div className={styles.fieldGroup}>
                        <label>Grupo</label>
                        <input 
                            type="text" 
                            name="grupo" 
                            value={formData.grupo} 
                            onChange={handleChange} 
                            required 
                            className={styles.input}
                            placeholder="Ej. A, B, 101"
                        />
                    </div>
                    <div className={styles.fieldGroup}>
                        <label>Aula Principal</label>
                        <input 
                            type="text" 
                            name="aula" 
                            value={formData.aula} 
                            onChange={handleChange} 
                            className={styles.input}
                            placeholder="Ej. B-204"
                        />
                    </div>
                    <div className={styles.fieldGroup}>
                        <label>Cupo Máximo</label>
                        <input 
                            type="number" 
                            name="cupo_maximo" 
                            value={formData.cupo_maximo} 
                            onChange={handleChange} 
                            min="1"
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.horariosHeader}>
                    <h3>Horarios de Clase</h3>
                    <button type="button" onClick={addHorario} className={styles.btnAddHorario}>
                        + Agregar Día
                    </button>
                </div>

                <div className={styles.horariosList}>
                    {horarios.map((h) => (
                        <div key={h.id} className={styles.horarioRow}>
                            <div className={styles.horarioFields}>
                                <select 
                                    value={h.dia_semana} 
                                    onChange={(e) => updateHorario(h.id, 'dia_semana', e.target.value)}
                                    className={styles.select}
                                >
                                    {diasSemana.map(d => <option key={d.val} value={d.val}>{d.label}</option>)}
                                </select>
                                <input 
                                    type="time" 
                                    value={h.hora_inicio} 
                                    onChange={(e) => updateHorario(h.id, 'hora_inicio', e.target.value)}
                                    className={styles.input}
                                />
                                <input 
                                    type="time" 
                                    value={h.hora_final} 
                                    onChange={(e) => updateHorario(h.id, 'hora_final', e.target.value)}
                                    className={styles.input}
                                />
                            </div>
                            <button type="button" onClick={() => removeHorario(h.id)} className={styles.btnRemoveHorario}>
                                <IconTrash />
                            </button>
                        </div>
                    ))}
                </div>

                <div className={styles.actions}>
                    <button type="button" onClick={() => navigate("/clases")} className={styles.btnCancel}>
                        Cancelar
                    </button>
                    <button type="submit" className={styles.btnSubmit} disabled={isSubmitting}>
                        {isSubmitting ? "Guardando..." : "Guardar Programación"}
                    </button>
                </div>
            </form>
        </div>
    );
}

const IconTrash = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
);
