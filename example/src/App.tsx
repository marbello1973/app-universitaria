// ==========================================
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { MenuLateral, Home, MateriaExplorer, EstudianteExplorer, ClaseExplorer, MatriculaExplorer, MisNotas, DetalleNotaMateria, Academico, MisAsistencias } from "./view/index.tsx"
import { Periodos, PeriodoDetalle, MateriaDetalle, CrearMateria, CrearEstudiante, CrearMatricula, CrearClase, EstudianteDetalle } from "./componentes/index";
import styles from "./App.module.css";

function App() {
    return (
        <Router>
            <div className={styles.mainLayout} style={{ display: "flex" }}>
                <MenuLateral />
                <main className={styles.contentArea}>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/academico" element={<Academico />} />
                        <Route path="/periodos" element={<Periodos />} />
                        <Route path="/materias" element={<MateriaExplorer />} />
                        <Route path="/matriculas" element={<MatriculaExplorer />} />
                        <Route path="/matriculas/nueva" element={<CrearMatricula />} />

                        <Route path="/periodos/detalle/:id" element={<PeriodoDetalle />} />
                        <Route path="/materias/detalle/:id" element={<MateriaDetalle />} />
                        <Route path="/materias/nueva" element={<CrearMateria />} />

                        <Route path="/estudiantes" element={<EstudianteExplorer />} />
                        <Route path="/estudiantes/nuevo" element={<CrearEstudiante />} />
                        <Route path="/estudiantes/detalle/:id" element={<EstudianteDetalle />} />

                        <Route path="/clases" element={<ClaseExplorer />} />
                        <Route path="/clases/nueva" element={<CrearClase />} />

                        <Route path="/notas" element={<MisNotas />} />
                        <Route path="/asistencia" element={<MisAsistencias />} />
                        <Route path="/notas/detalle/:id" element={<DetalleNotaMateria />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;
