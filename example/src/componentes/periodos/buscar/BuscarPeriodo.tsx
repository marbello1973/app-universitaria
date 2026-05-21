import { invoke } from "@tauri-apps/api/core";
import { useState, useEffect } from "react";
import { Periodo } from "../../../type";
import PeriodoCard from "../card/PeriodoCard";
import styles from "./BuscarPeriodo.module.css";

interface BuscarPeriodoProps {
    onResultados?: (periodos: Periodo[]) => void;
}

export default function BuscarPeriodo({ onResultados }: BuscarPeriodoProps) {

    const [termino, setTermino] = useState("");
    const [periodos, setPeriodos] = useState<Periodo[]>([]);
    const [sugerencias, setSugerencias] = useState<Periodo[]>([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [mostrarSugerencias, setMostrarSugerencias] = useState(false);

    // Efecto para búsqueda en tiempo real (debounced)
    useEffect(() => {
        if (!termino.trim()) {
            setSugerencias([]);
            setMostrarSugerencias(false);
            return;
        }

        const timeoutId = setTimeout(async () => {
            try {
                const resultados = await invoke<Periodo[]>("obtener_periodo_handler_command", {
                    item: termino.trim()
                });

                setSugerencias(resultados.slice(0, 5)); // Mostrar solo 5 sugerencias
                setMostrarSugerencias(resultados.length > 0);
            } catch (err) {
                console.error("Error en sugerencias:", err);
                setSugerencias([]);
            }
        }, 300); // Esperar 300ms después de que el usuario deje de escribir

        return () => clearTimeout(timeoutId);
    }, [termino]);

    const buscarPeriodos = async () => {
        if (!termino.trim()) {
            setError("Ingrese un término de búsqueda");
            return;
        }

        setCargando(true);
        setError("");
        setMostrarSugerencias(false);

        try {
            const resultados = await invoke<Periodo[]>("obtener_periodo_handler_command", {
                item: termino.trim()
            });

            setPeriodos(resultados);

            if (onResultados) {
                onResultados(resultados);
            }

            if (resultados.length === 0) {
                setError("No se encontraron períodos");
            }
        } catch (err: any) {
            const msj = err.message || JSON.stringify(err);
            setError(`Error al buscar: ${msj}`);
        } finally {
            setCargando(false);
        }
    };

    const seleccionarSugerencia = (periodo: Periodo) => {
        setTermino(periodo.nombre);
        setSugerencias([]);
        setMostrarSugerencias(false);
        // Opcional: mostrar los resultados de esa sugerencia
        setPeriodos([periodo]);
    };

    const limpiarBusqueda = async () => {
        setTermino("");
        setPeriodos([]);
        setError("");

        // Opcional: traer todos los períodos nuevamente
        try {
            const todos = await invoke<Periodo[]>("obtener_periodo_handler_command", {
                item: null
            });
            setPeriodos(todos);
        } catch (err) {
            console.error("Error al cargar todos:", err);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            buscarPeriodos();
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.busquedaContainer}>
                <div className={styles.inputWrapper}>
                    <input
                        type="text"
                        className={styles.input}
                        placeholder="Buscar por nombre o fecha..."
                        value={termino}
                        onChange={(e) => setTermino(e.target.value)}
                        onKeyPress={handleKeyPress}
                        onFocus={() => termino.trim() && sugerencias.length > 0 && setMostrarSugerencias(true)}
                        onBlur={() => {
                            setTimeout(() => setMostrarSugerencias(false), 200);
                        }}
                    />
                    {/* Dropdown de sugerencias */}
                    {mostrarSugerencias && sugerencias.length > 0 && (
                        <div className={styles.sugerenciasDropdown}>
                            {sugerencias.map((sugerencia) => (
                                <div
                                    key={sugerencia.id}
                                    className={styles.sugerenciaItem}
                                    onClick={() => seleccionarSugerencia(sugerencia)}
                                    onMouseDown={(e) => e.preventDefault()} // Evita perder el foco
                                >
                                    <span className={styles.sugerenciaNombre}>{sugerencia.nombre}</span>
                                    <span className={styles.sugerenciaFecha}>
                                        {new Date(sugerencia.fecha_inicio).toLocaleDateString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <button
                    className={styles.btnBuscar}
                    onClick={buscarPeriodos}
                    disabled={cargando}
                >
                    {/*cargando ? "Buscando..." : "🔍 Buscar"*/}
                    {cargando ? (<span className={styles.spinner}></span>)
                        :
                        (
                            <>
                                <div className={styles.iconoLupaSmall}>
                                    <IconoLupa />
                                </div>
                                <span>Buscar</span>
                            </>
                        )}
                </button>

                {termino && (
                    <button
                        className={styles.btnLimpiar}
                        onClick={limpiarBusqueda}
                        title="Limpiar búsqueda"
                    >
                        <IconX />
                    </button>
                )}
            </div>

            {error && <p className={styles.error}>{error}</p>}

            {periodos.length > 0 && (
                <div className={styles.resultados}>
                    <h3 className={styles.tituloResultados}>
                        Resultados ({periodos.length})
                    </h3>
                    <div className={styles.listaPeriodos}>
                        {periodos.map((periodo) => (
                            <PeriodoCard key={periodo.id} periodo={periodo} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

const IconX = () => (
    <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);

const IconoLupa = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
);

