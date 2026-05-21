import { invoke } from "@tauri-apps/api/core";
import { useState, useEffect } from "react";
import { Materia } from "../../../type";
import MateriaCard from "../card/MateriaCard";
import styles from "./BuscarMateria.module.css";

interface BuscarMateriaProps {
    onResultados?: (materias: Materia[]) => void;
}

export default function BuscarMateria({ onResultados }: BuscarMateriaProps) {
    const [termino, setTermino] = useState("");
    const [materias, setMaterias] = useState<Materia[]>([]);
    const [sugerencias, setSugerencias] = useState<Materia[]>([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [mostrarSugerencias, setMostrarSugerencias] = useState(false);

    useEffect(() => {
        if (!termino.trim()) {
            setSugerencias([]);
            setMostrarSugerencias(false);
            return;
        }

        const timeoutId = setTimeout(async () => {
            try {
                // Adaptado al comando de materias
                const resultados = await invoke<Materia[]>("obtener_materias_handler_command", {
                    item: termino.trim()
                });
                setSugerencias(resultados.slice(0, 5));
                setMostrarSugerencias(resultados.length > 0);
            } catch (err) {
                console.error("Error en sugerencias:", err);
            }
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [termino]);

    const buscarMaterias = async () => {
        if (!termino.trim()) return;

        setCargando(true);
        setError("");
        setMostrarSugerencias(false);

        try {
            const resultados = await invoke<Materia[]>("obtener_materia_handler_command", {
                item: termino.trim()
            });
            setMaterias(resultados);
            if (onResultados) onResultados(resultados);
            if (resultados.length === 0) setError("No se encontraron materias");
        } catch (err: any) {
            setError(`Error: ${err.message || JSON.stringify(err)}`);
        } finally {
            setCargando(false);
        }
    };

    const seleccionarSugerencia = (m: Materia) => {
        setTermino(m.nombre);
        setSugerencias([]);
        setMostrarSugerencias(false);
        setMaterias([m]);
    };

    const limpiarBusqueda = async () => {
        setTermino("");
        setMaterias([]);
        setError("");
    };

    return (
        <div className={styles.container}>
            <div className={styles.busquedaContainer}>
                <div className={styles.inputWrapper}>
                    <input
                        type="text"
                        className={styles.input}
                        placeholder="Buscar por nombre, código o especialidad..."
                        value={termino}
                        onChange={(e) => setTermino(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && buscarMaterias()}
                        onFocus={() => termino.trim() && sugerencias.length > 0 && setMostrarSugerencias(true)}
                        onBlur={() => setTimeout(() => setMostrarSugerencias(false), 200)}
                    />
                    {mostrarSugerencias && (
                        <div className={styles.sugerenciasDropdown}>
                            {sugerencias.map((s) => (
                                <div key={s.id} className={styles.sugerenciaItem} onClick={() => seleccionarSugerencia(s)}>
                                    <span className={styles.sugerenciaNombre}>{s.nombre}</span>
                                    <span className={styles.sugerenciaMeta}>{s.codigo}</span>
                                </div>
                            ))}
                        </div>
                    )}
                    {termino && (
                        <button className={styles.btnLimpiar} onClick={limpiarBusqueda}>
                            <IconX />
                        </button>
                    )}
                </div>

                <button className={styles.btnBuscar} onClick={buscarMaterias} disabled={cargando}>
                    {cargando ? <span className={styles.spinner}></span> : <><IconLupa /> Buscar</>}
                </button>
            </div>

            {error && <p className={styles.error}>{error}</p>}

            {materias.length > 0 && (
                <div className={styles.resultados}>
                    <h3 className={styles.tituloResultados}>Materias Encontradas ({materias.length})</h3>
                    <div className={styles.listaMaterias}>
                        {materias.map((m) => (
                            <MateriaCard key={m.id} materia={m} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// Iconos adicionales
const IconX = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
const IconLupa = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>;
