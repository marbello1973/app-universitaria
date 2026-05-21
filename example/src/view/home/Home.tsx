import { useState, useEffect, useMemo, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router-dom";
import styles from "./Home.module.css";
import { Horario, ClaseDisponible, Materia, Estudiante, Periodo, NotaEstudiante } from "../../type.tsx";
import { AsistenciaModal } from "../../componentes/index";
import { StudentChatCard, ChatPopup } from "../../componentes/chat/StudentChat.tsx";

function isTauri(): boolean {
    return typeof window !== 'undefined' && '__TAURI__' in window;
}

async function safeInvoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T | null> {
    if (!isTauri()) {
        console.warn('Tauri API not available (running in browser)');
        return null;
    }
    try {
        return await invoke<T>(cmd, args);
    } catch (e) {
        console.error(`Command ${cmd} failed:`, e);
        return null;
    }
}

interface SearchResult {
    id: string;
    name: string;
    category: "Materia" | "Estudiante" | "Periodo" | "Clase";
    original: any;
}

export const Home = () => {
    const navigate = useNavigate();
    const [busqueda, setBusqueda] = useState("");
    const [resultados, setResultados] = useState<SearchResult[]>([]);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [allHorarios, setAllHorarios] = useState<Horario[]>([]);
    const [allClases, setAllClases] = useState<ClaseDisponible[]>([]);
    const [allNotas, setAllNotas] = useState<NotaEstudiante[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isChatOpen, setIsChatOpen] = useState(false);
    
    // Estados para Estudiante Local (Configuración)
    const [estudianteLocal, setEstudianteLocal] = useState<{nombre: string, codigo: string} | null>(() => {
        const saved = localStorage.getItem("estudiante_pro");
        return saved ? JSON.parse(saved) : null;
    });
    const [showSetup, setShowSetup] = useState(!estudianteLocal);
    const [setupForm, setSetupForm] = useState({ 
        nombre: estudianteLocal?.nombre || "", 
        codigo: estudianteLocal?.codigo || "" 
    });

    // Estados para Asistencia
    const [asistenciaConfig, setAsistenciaConfig] = useState({
        isOpen: false,
        claseId: "",
        materiaNombre: ""
    });

    const weekDays = useMemo(() => {
        const days = [];
        for (let i = -3; i <= 3; i++) {
            const d = new Date();
            d.setDate(d.getDate() + i);
            days.push(d);
        }
        return days;
    }, []);

    const calendarRef = useRef<HTMLDivElement>(null);

    const greeting = useMemo(() => {
        const hour = new Date().getHours();
        let base = "";
        if (hour < 12) base = "¡Buen día!";
        else if (hour < 18) base = "¡Buena tarde!";
        else base = "¡Buena noche!";

        return estudianteLocal ? `${base} ${estudianteLocal.nombre.split(' ')[0]} 👋` : `${base} 👋`;
    }, [estudianteLocal]);

    useEffect(() => {
        cargarDatos();
        if (calendarRef.current) {
            const todayIdx = 3;
            const container = calendarRef.current;
            const items = container.querySelectorAll(`.${styles.dateCard}`);
            if (items[todayIdx]) {
                const item = items[todayIdx] as HTMLElement;
                container.scrollLeft = item.offsetLeft - (container.clientWidth / 2) + (item.clientWidth / 2);
            }
        }
    }, []);

    const handleSaveSetup = () => {
        if (!setupForm.nombre.trim() || !setupForm.codigo.trim()) return;
        const data = { nombre: setupForm.nombre, codigo: setupForm.codigo };
        localStorage.setItem("estudiante_pro", JSON.stringify(data));
        setEstudianteLocal(data);
        setShowSetup(false);
    };

    const cargarDatos = async () => {
        if (!isTauri()) {
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        try {
            const [horarios, clases, notas] = await Promise.all([
                safeInvoke<Horario[]>("obtener_horario_handler_command", { clase_id: null }),
                safeInvoke<ClaseDisponible[]>("obtener_clases_disponibles_handler_command"),
                safeInvoke<NotaEstudiante[]>("obtener_notas_estudiante_handler_command", { estudianteId: null })
            ]);
            setAllHorarios(horarios || []);
            setAllClases(clases || []);
            setAllNotas(notas || []);
        } catch (error) {
            console.error("Error al cargar datos:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const dayHasClasses = (date: Date) => {
        const jsDay = date.getDay();
        const backendDay = jsDay === 0 ? 7 : jsDay;
        return allHorarios.some(h => h.dia_semana === backendDay);
    };

    useEffect(() => {
        if (busqueda.length < 2) {
            setResultados([]);
            return;
        }

        const buscarGlobal = async () => {
            try {
                const [materias, estudiantes, periodos] = await Promise.all([
                    invoke<Materia[]>("obtener_materia_handler_command", { item: busqueda }),
                    invoke<Estudiante[]>("obtener_estudiante_handler_command", { item: busqueda }),
                    invoke<Periodo[]>("obtener_periodo_handler_command", { item: busqueda })
                ]);

                const formatted: SearchResult[] = [
                    ...materias.map(m => ({ id: m.id, name: m.nombre, category: "Materia" as const, original: m })),
                    ...estudiantes.map(e => ({ id: e.id, name: e.nombre, category: "Estudiante" as const, original: e })),
                    ...periodos.map(p => ({ id: p.id, name: p.nombre, category: "Periodo" as const, original: p }))
                ];
                setResultados(formatted.slice(0, 10));
            } catch (error) {
                console.error("Error en búsqueda global:", error);
            }
        };

        const timeoutId = setTimeout(buscarGlobal, 300);
        return () => clearTimeout(timeoutId);
    }, [busqueda]);

    const agendaDia = useMemo(() => {
        const jsDay = selectedDate.getDay();
        const backendDay = jsDay === 0 ? 7 : jsDay;

        return allHorarios
            .filter(h => h.dia_semana === backendDay)
            .map(h => {
                const claseInfo = allClases.find(c => c.id === h.clase_id);
                return { ...h, claseInfo };
            })
            .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));
    }, [selectedDate, allHorarios, allClases]);

    const handleResultClick = (res: SearchResult) => {
        setBusqueda("");
        setResultados([]);
        if (res.category === "Materia") navigate(`/materias/detalle/${res.id}`, { state: { materia: res.original } });
        if (res.category === "Estudiante") navigate(`/estudiantes/detalle/${res.id}`, { state: { estudiante: res.original } });
        if (res.category === "Periodo") navigate(`/periodos`);
    };

    const statsAcademica = useMemo(() => {
        if (!allNotas || allNotas.length === 0) return { promedio: 0, creditos: 0 };
        
        const materiasCodigos = [...new Set(allNotas.map(n => n.materia_codigo))];
        let sumaPromedios = 0;
        let materiasConNotas = 0;
        
        materiasCodigos.forEach(cod => {
            const notasMateria = allNotas.filter(n => n.materia_codigo === cod);
            if (notasMateria.length > 0) {
                const promedioMateria = notasMateria.reduce((acc, n) => acc + n.nota_ponderada, 0);
                sumaPromedios += promedioMateria;
                materiasConNotas++;
            }
        });

        return {
            promedio: materiasConNotas > 0 ? parseFloat((sumaPromedios / materiasConNotas).toFixed(2)) : 0,
            creditos: allClases.length * 3 
        };
    }, [allNotas, allClases]);

    const progress = 65; 

    return (
        <div className={styles.container}>
            <div className={styles.welcomeSection}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h1 className={styles.greeting}>{greeting}</h1>
                    <button className={styles.configBtn} onClick={() => setShowSetup(true)}>
                        <IconConfig />
                    </button>
                </div>
                <p className={styles.subGreeting}>
                    {agendaDia.length > 0 
                        ? `Tienes ${agendaDia.length} clases para hoy.` 
                        : "No tienes clases programadas para hoy."}
                </p>
            </div>

            <div className={styles.searchSection}>
                <input 
                    type="text" 
                    placeholder="Buscar materias, alumnos o periodos..." 
                    className={styles.searchInput}
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
                {resultados.length > 0 && (
                    <div className={styles.searchResults}>
                        {resultados.map(res => (
                            <div 
                                key={`${res.category}-${res.id}`} 
                                className={styles.searchItem}
                                onClick={() => handleResultClick(res)}
                            >
                                <div className={styles.itemCategory}>{res.category}</div>
                                <div className={styles.itemName}>{res.name}</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <StudentChatCard onClick={() => setIsChatOpen(true)} />

            <div className={styles.performanceGrid}>
                <div className={styles.perfCard} onClick={() => navigate("/notas")} style={{ cursor: 'pointer' }}>
                    <span className={styles.perfLabel}>Promedio</span>
                    <span className={styles.perfValue}>
                        {statsAcademica.promedio > 0 ? statsAcademica.promedio.toFixed(1) : "0.0"}
                    </span>
                    <span className={styles.perfSub}>Ver Mis Notas</span>
                </div>
                <div className={styles.perfCard} onClick={() => navigate("/matriculas")} style={{ cursor: 'pointer' }}>
                    <span className={styles.perfLabel}>Matrículas</span>
                    <span className={styles.perfValue}>{allClases.length}</span>
                    <span className={styles.perfSub}>Clases activas</span>
                </div>
            </div>

            <div className={styles.progressSection}>
                <div className={styles.progressHeader}>
                    <span>Progreso del Periodo</span>
                    <span>{progress}%</span>
                </div>
                <div className={styles.progressBar}>
                    <div className={styles.progressFill} style={{ width: `${progress}%` }}></div>
                </div>
            </div>

            <div className={styles.calendarContainer} ref={calendarRef}>
                {weekDays.map((date, idx) => {
                    const isSelected = date.toDateString() === selectedDate.toDateString();
                    const hasClasses = dayHasClasses(date);
                    
                    return (
                        <div 
                            key={idx}
                            className={`${styles.dateCard} ${isSelected ? styles.activeDate : ""} ${isLoading ? styles.skeleton : ""}`}
                            onClick={() => setSelectedDate(date)}
                        >
                            <span className={styles.dayName}>
                                {date.toLocaleDateString('es-ES', { weekday: 'short' })}
                            </span>
                            <span className={styles.dayNum}>{date.getDate()}</span>
                            {hasClasses && <div className={styles.hasActivityIndicator}></div>}
                        </div>
                    );
                })}
            </div>

            <section className={styles.agendaSection}>
                <h3 className={styles.sectionTitle}>
                    {selectedDate.toDateString() === new Date().toDateString() 
                        ? "Tu Agenda de Hoy" 
                        : `Clases del ${selectedDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })}`}
                </h3>

                {isLoading ? (
                    [1, 2].map(i => <div key={i} className={`${styles.classCard} ${styles.skeleton}`} style={{height: 120, marginBottom: 15}}></div>)
                ) : agendaDia.length === 0 ? (
                    <div className={styles.noClasses}>
                        <p>No hay clases para este día.</p>
                    </div>
                ) : (
                    agendaDia.map((item, i) => (
                        <div key={i} className={styles.classCard}>
                            <div className={styles.classMainInfo}>
                                <div className={styles.timeInfo}>
                                    <span className={styles.startTime}>{item.hora_inicio}</span>
                                    <span className={styles.endTime}>{item.hora_final}</span>
                                </div>
                                <div className={styles.classDetails}>
                                    <h4 className={styles.subjectTitle}>
                                        {item.claseInfo?.materia_nombre}
                                    </h4>
                                    <span className={styles.instructorName}>
                                        {item.claseInfo?.instructor}
                                    </span>
                                    <div className={styles.roomTag}>
                                        <IconRoom /> {item.salon}
                                    </div>
                                </div>
                            </div>
                            
                            <div className={styles.classActions}>
                                <button className={styles.actionBtn} onClick={() => navigate("/notas")}>
                                    <IconNotes /> Notas
                                </button>
                                <button 
                                    className={styles.actionBtn}
                                    onClick={() => setAsistenciaConfig({
                                        isOpen: true,
                                        claseId: item.clase_id,
                                        materiaNombre: item.claseInfo?.materia_nombre || "Clase"
                                    })}
                                >
                                    <IconCheck /> Asistencia
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </section>

            <button className={styles.fab} onClick={() => navigate("/matriculas/nueva")}>
                <IconPlus />
            </button>

            <ChatPopup 
                isOpen={isChatOpen} 
                onClose={() => setIsChatOpen(false)} 
                topic="global-student-chat"
            />

            <AsistenciaModal 
                isOpen={asistenciaConfig.isOpen}
                onClose={() => setAsistenciaConfig(prev => ({ ...prev, isOpen: false }))}
                claseId={asistenciaConfig.claseId}
                materiaNombre={asistenciaConfig.materiaNombre}
            />

            {/* MODAL SETUP INICIAL */}
            {showSetup && (
                <div className={styles.setupOverlay}>
                    <div className={styles.setupCard}>
                        <div className={styles.setupIcon}>
                            <IconStudent />
                        </div>
                        <h2 className={styles.setupTitle}>Configura tu Perfil</h2>
                        <p className={styles.setupDesc}>
                            Para que la aplicación funcione correctamente, necesitamos saber quién eres.
                        </p>
                        
                        <div className={styles.setupForm}>
                            <div className={styles.setupField}>
                                <label>Nombre Completo</label>
                                <input 
                                    className={styles.setupInput}
                                    value={setupForm.nombre}
                                    onChange={(e) => setSetupForm(prev => ({ ...prev, nombre: e.target.value }))}
                                    placeholder="Ej: Juan Pérez"
                                />
                            </div>
                            <div className={styles.setupField}>
                                <label>Código Estudiantil</label>
                                <input 
                                    className={styles.setupInput}
                                    value={setupForm.codigo}
                                    onChange={(e) => setSetupForm(prev => ({ ...prev, codigo: e.target.value }))}
                                    placeholder="Ej: 20241001"
                                />
                            </div>
                            <button className={styles.setupBtn} onClick={handleSaveSetup}>
                                Comenzar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const IconConfig = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
);

const IconStudent = () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
);

const IconRoom = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
);

const IconPlus = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);

const IconNotes = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
);

const IconCheck = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
);
