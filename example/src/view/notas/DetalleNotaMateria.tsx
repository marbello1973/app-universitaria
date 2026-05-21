import { useState, useMemo, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styles from "./DetalleNotaMateria.module.css";
import { MatriculaDetallada, NotaEstudiante } from "../../type.tsx";
import { invoke } from "@tauri-apps/api/core";

interface ItemNota {
    id: string;
    descripcion: string;
    valor: string; // Usamos string para el input para evitar ceros forzados
    porcentaje: string;
    isSaved?: boolean;
}

export default function DetalleNotaMateria() {
    const location = useLocation();
    const navigate = useNavigate();
    const matricula = location.state?.matricula as MatriculaDetallada;

    const [items, setItems] = useState<ItemNota[]>([
        { id: "1", descripcion: "Parcial 1", valor: "", porcentaje: "30" },
        { id: "2", descripcion: "Talleres", valor: "", porcentaje: "30" },
        { id: "3", descripcion: "Examen Final", valor: "", porcentaje: "40" },
    ]);
    const [isSaving, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (matricula) {
            cargarNotasReales();
        }
    }, [matricula]);

    const cargarNotasReales = async () => {
        try {
            const res = await invoke<NotaEstudiante[]>("obtener_notas_estudiante_handler_command", { estudianteId: null });
            const misNotas = res.filter(n => n.periodo_id === matricula.periodo_id && n.materia_codigo === matricula.materia_codigo);
            
            if (misNotas.length > 0) {
                const mapped = misNotas.map(n => ({
                    id: crypto.randomUUID(),
                    descripcion: n.tipo_actividad,
                    valor: n.valor_nota.toString(),
                    porcentaje: n.porcentaje.toString(),
                    isSaved: true
                }));
                setItems(mapped);
            }
        } catch (error) {
            console.error("Error al cargar notas:", error);
        }
    };

    const notaFinal = useMemo(() => {
        const suma = items.reduce((acc, item) => {
            const v = parseFloat(item.valor) || 0;
            const p = parseFloat(item.porcentaje) || 0;
            return acc + (v * (p / 100));
        }, 0);
        return parseFloat(suma.toFixed(2));
    }, [items]);

    const porcentajeTotal = useMemo(() => {
        return items.reduce((acc, item) => acc + (parseFloat(item.porcentaje) || 0), 0);
    }, [items]);

    const updateItem = (id: string, field: keyof ItemNota, value: string) => {
        setItems(prev => prev.map(item => 
            item.id === id ? { ...item, [field]: value } : item
        ));
    };

    const addItem = () => {
        setItems([...items, { id: crypto.randomUUID(), descripcion: "", valor: "", porcentaje: "", isSaved: false }]);
    };

    const removeItem = (id: string) => {
        setItems(items.filter(i => i.id !== id));
    };

    const handleSave = async () => {
        if (porcentajeTotal !== 100) {
            alert("El porcentaje total debe sumar exactamente 100% antes de guardar.");
            return;
        }

        setIsSubmitting(true);
        try {
            // Preparamos el array de notas para el comando batch
            const notasData = items.map(item => ({
                id: "", // Backend genera UUID
                matricula_id: matricula.id,
                clase_id: matricula.clase_id,
                tipo_actividad: item.descripcion || "Actividad sin nombre",
                valor_nota: parseFloat(item.valor) || 0,
                porcentaje: parseFloat(item.porcentaje) || 0,
                fecha_registro: new Date().toISOString(),
                observaciones: null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            }));

            // Llamada única al backend
            const response = await invoke<string>("guardar_notas_batch_handler_command", { 
                notas: notasData 
            });
            
            alert(`¡Éxito! ${response}`);
            navigate("/notas");
        } catch (error: any) {
            console.error("Error al guardar notas:", error);
            const errorMsg = error?.message || (typeof error === 'string' ? error : JSON.stringify(error));
            alert("Error al guardar: " + errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!matricula) return <p>Cargando información...</p>;

    return (
        <div className={styles.container}>
            <button onClick={() => navigate(-1)} className={styles.backBtn}>
                ← Volver a Mis Notas
            </button>

            <header className={styles.header}>
                <h2 className={styles.title}>{matricula.materia_nombre}</h2>
                <div className={styles.metaRow}>
                    <span className={styles.badge}>{matricula.periodo_nombre}</span>
                    <span className={styles.instructor}>Prof. {matricula.instructor}</span>
                </div>
            </header>

            <div className={styles.calcSection}>
                <div className={styles.tableHeader}>
                    <span>ACTIVIDAD ACADÉMICA</span>
                    <span style={{ textAlign: 'center' }}>NOTA</span>
                    <span style={{ textAlign: 'center' }}>PESO %</span>
                    <span></span>
                </div>

                <div className={styles.rowsContainer}>
                    {items.map(item => (
                        <div key={item.id} className={styles.notaRow}>
                            <div className={styles.inputWrapper}>
                                <input 
                                    className={styles.input}
                                    placeholder="Ej: Parcial 1, Taller, Expo..."
                                    value={item.descripcion}
                                    onChange={(e) => updateItem(item.id, 'descripcion', e.target.value)}
                                />
                            </div>
                            <div className={styles.inputWrapper}>
                                <input 
                                    type="text"
                                    inputMode="decimal"
                                    className={`${styles.input} ${styles.centerText}`}
                                    placeholder="0.0"
                                    value={item.valor}
                                    onChange={(e) => {
                                        const val = e.target.value.replace(',', '.');
                                        if (val === "" || /^\d*\.?\d*$/.test(val)) {
                                            updateItem(item.id, 'valor', val);
                                        }
                                    }}
                                />
                            </div>
                            <div className={styles.inputWrapper}>
                                <input 
                                    type="text"
                                    inputMode="numeric"
                                    className={`${styles.input} ${styles.centerText}`}
                                    placeholder="0"
                                    value={item.porcentaje}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === "" || /^\d*$/.test(val)) {
                                            updateItem(item.id, 'porcentaje', val);
                                        }
                                    }}
                                />
                            </div>
                            <button className={styles.deleteBtn} onClick={() => removeItem(item.id)}>
                                <IconTrash />
                            </button>
                        </div>
                    ))}
                </div>

                <button className={styles.addBtn} onClick={addItem}>
                    + Agregar actividad
                </button>

                <div className={`${styles.totalInfo} ${porcentajeTotal !== 100 ? styles.warning : styles.success}`}>
                    <div className={styles.totalRow}>
                        <span>Suma de porcentajes:</span>
                        <strong>{porcentajeTotal}%</strong>
                    </div>
                    {porcentajeTotal !== 100 && (
                        <p className={styles.helperText}>Asegúrate de que el peso total sume 100%</p>
                    )}
                </div>

                <footer className={styles.footer}>
                    <div className={styles.finalLabel}>PROMEDIO CALCULADO</div>
                    <div className={styles.finalValue}>{notaFinal}</div>
                </footer>
            </div>

            <button 
                className={styles.saveBtn} 
                onClick={handleSave}
                disabled={isSaving || porcentajeTotal !== 100}
            >
                {isSaving ? "Guardando..." : "Confirmar y Guardar Notas"}
            </button>
            
            <p className={styles.disclaimer}>
                * Las notas guardadas se reflejarán en tu promedio general del semestre.
            </p>
        </div>
    );
}

const IconTrash = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
);
