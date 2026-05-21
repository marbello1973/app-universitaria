import { invoke } from "@tauri-apps/api/core"
import styles from "./Periodos.module.css"
import { useState, useEffect } from "react";
import { Periodo } from "../../../type.tsx";
import PeriodoCard from "../card/PeriodoCard.tsx";

export default function CrearPeriodo() {

    const [periodos, setPeriodos] = useState<Periodo[]>([]);
    const [periodo, setPeriodo] = useState<Partial<Periodo>>({ nombre: '' });
    const [result, setResult] = useState('');

    useEffect(() => {
        cargarPeriodos();
    }, []);

    const cargarPeriodos = async () => {
        try {
            const res = await invoke<Periodo[]>("obtener_periodo_handler_command", { item: null });
            // Mostrar solo los primeros 5
            setPeriodos(res.slice(0, 5));
        } catch (error) {
            console.error("Error al cargar periodos:", error);
        }
    };

    const crearPeriodo = async () => {
        if (!periodo.nombre?.trim()) {
            setResult("Nombre obligatorio");
            return;
        }

        try {
            const periodoCompleto: Periodo = {
                id: "", 
                nombre: periodo.nombre,
                estado: true,
                fecha_inicio: new Date().toISOString().split('T')[0],
                fecha_fin: new Date(new Date().setMonth(new Date().getMonth() + 6)).toISOString().split('T')[0],
                fecha_creacion: new Date().toISOString(),
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                usuario_creador: 'admin',
                fecha_cierre: null,
                motivo_cierre: null,
                fecha_actualizacion: null,
                usuario_actualizacion: null,
                observaciones: null
            }

            await invoke("crear_periodo_handler_command", { periodo: periodoCompleto });
            setResult(`Periodo creado exitosamente`);
            setPeriodo({ nombre: '' });
            
            // Recargar la lista para mostrar el nuevo (limitando a 5)
            await cargarPeriodos();
        } catch (error) {
            setResult(`Error crear periodo ${error}`);
        }
    }

    return (
        <div className={styles.container}>
            <h1>Registrar período académico</h1>
            <p className={styles.description}>
                Los estudiantes podrán matricular sus materias una vez que el período esté registrado
            </p>
            <input
                type="text"
                placeholder="Ejemplo: 2026-1"
                value={periodo?.nombre || ''}
                onChange={(e) => setPeriodo(prev => ({ ...prev, nombre: e.target.value }))}
                className={styles.input}
            />
            <button
                onClick={crearPeriodo}
                disabled={!periodo.nombre?.trim()}
                className={!periodo.nombre?.trim() ? styles.buttonDisabled : styles.buttonActive}
            >
                Registrar período académico
            </button>
            {result && <p className={styles.result}>{result}</p>}
            
            <div className={styles.listSection}>
                <header className={styles.listHeader}>
                    <h4>Periodos Registrados</h4>
                    <span className={styles.countBadge}>{periodos.length} Recientes</span>
                </header>

                <div className={styles.grid}>
                    {periodos.map(p => (
                        <PeriodoCard
                            key={p.id}
                            periodo={p}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}




