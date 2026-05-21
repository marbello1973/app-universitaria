use serde::{Deserialize, Serialize};
use sqlx::prelude::*;

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct Periodos {
    pub id: String,
    pub nombre: String,
    pub estado: bool,
    pub fecha_inicio: String,   // YYYY-MM-DD
    pub fecha_fin: String,      // YYYY-MM-DD
    pub fecha_creacion: String, // Datetime
    pub usuario_creador: Option<String>,
    pub fecha_cierre: Option<String>,
    pub motivo_cierre: Option<String>,
    pub fecha_actualizacion: Option<String>,
    pub usuario_actualizacion: Option<String>,
    pub observaciones: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Deserialize)]
pub struct CrearPeriodo {
    pub nombre: String,
    pub fecha_inicio: String,
    pub fecha_fin: String,
}

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct Materias {
    pub id: String,
    pub nombre: String,
    pub creditos: i32,
    pub especialidad: String,
    pub codigo: String,
    pub semestre: Option<i32>,
    pub horas_teoricas: Option<i32>,
    pub horas_practicas: Option<i32>,
    pub estado: bool,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Deserialize)]
pub struct CrearMateria {
    pub nombre: String,
    pub creditos: i32,
    pub especialidad: String,
    pub codigo: String,
    pub semestre: Option<i32>,
}

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct Clases {
    pub id: String,
    pub materia_id: String,
    pub periodo_id: String,
    pub instructor: String,
    pub grupo: String,
    pub cupo_maximo: Option<i32>,
    pub cupo_actual: Option<i32>,
    pub aula: Option<String>,
    pub estado: bool,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct Horarios {
    pub id: String,
    pub clase_id: String,
    pub dia_semana: i32,
    pub hora_inicio: String,
    pub hora_final: String,
    pub salon: String,
    pub tipo_clase: Option<String>, // 'teorica', 'practica', 'laboratorio'
    pub frecuencia: Option<String>, // 'semanal', 'quincenal'
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Deserialize, Serialize, Clone, FromRow)]
pub struct Notas {
    pub id: String,
    pub clase_id: String,
    pub tipo_actividad: String,
    pub valor_nota: f32,
    pub porcentaje: f32,
    pub matricula_id: String,
    pub fecha_registro: String,
    pub observaciones: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

// =========================
// Nuevos structs para las tablas adicionales
// =========================

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct Estudiantes {
    pub id: String,
    pub codigo: String,
    pub nombre: String,
    pub email: Option<String>,
    pub telefono: Option<String>,
    pub direccion: Option<String>,
    pub fecha_nacimiento: Option<String>,
    pub estado: bool,
    pub fecha_registro: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct Matriculas {
    pub id: String,
    pub estudiante_id: String,
    pub clase_id: String,
    pub fecha_matricula: String,
    pub estado: bool,
    pub tipo_matricula: Option<String>, // 'regular', 'repite', 'homologacion'
    pub observaciones: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct Usuarios {
    pub id: String,
    pub nombre: String,
    pub email: String,
    pub rol: String, // 'admin', 'profesor', 'coordinador', 'secretaria'
    pub estado: bool,
    pub created_at: String,
}

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct Asistencia {
    pub id: String,
    pub matricula_id: String,
    pub fecha: String, // YYYY-MM-DD
    pub estado: String, // 'presente', 'ausente', 'tarde', 'excusa'
    pub observaciones: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

// =========================
// Structs para vistas
// =========================

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct PeriodoActivo {
    pub id: String,
    pub nombre: String,
    pub estado: bool,
    pub fecha_inicio: String,
    pub fecha_fin: String,
    pub fecha_creacion: String,
    pub usuario_creador: Option<String>,
    pub fecha_cierre: Option<String>,
    pub motivo_cierre: Option<String>,
    pub fecha_actualizacion: Option<String>,
    pub usuario_actualizacion: Option<String>,
    pub observaciones: Option<String>,
    pub created_at: String,
    pub updated_at: String,
    pub estado_real: bool,
    pub dias_restantes: f64,
    pub estado_texto: String,
}

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct ClaseDisponible {
    pub id: String,
    pub materia_id: String,
    pub periodo_id: String,
    pub instructor: String,
    pub grupo: String,
    pub cupo_maximo: Option<i32>,
    pub cupo_actual: Option<i32>,
    pub aula: Option<String>,
    pub estado: bool,
    pub created_at: String,
    pub updated_at: String,
    pub materia_nombre: String,
    pub materia_codigo: String,
    pub creditos: i32,
    pub periodo_nombre: String,
    pub cupos_disponibles: i32,
}

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct NotaEstudiante {
    pub estudiante_id: String,
    pub estudiante_nombre: String,
    pub estudiante_codigo: String,
    pub materia_codigo: String,
    pub materia_nombre: String,
    pub grupo: String,
    pub tipo_actividad: String,
    pub valor_nota: f32,
    pub porcentaje: f32,
    pub nota_ponderada: f32,
    pub periodo_id: String,
}

#[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
pub struct MatriculaDetallada {
    pub id: String,
    pub estudiante_id: String,
    pub estudiante_nombre: String,
    pub estudiante_codigo: String,
    pub clase_id: String,
    pub grupo: String,
    pub updated_at: String,
    }

    #[derive(Debug, Serialize, Deserialize, Clone, FromRow)]
    pub struct AsistenciaDetallada {
    pub id: String,
    pub matricula_id: String,
    pub estudiante_id: String,
    pub estudiante_nombre: String,
    pub estudiante_codigo: String,
    pub clase_id: String,
    pub materia_nombre: String,
    pub clase_instructor: String,
    pub fecha: String,
    pub estado: String,
    pub observaciones: Option<String>,
    }

