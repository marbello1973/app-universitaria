export interface Periodo {
    id: string;
    nombre: string;
    estado: boolean;
    fecha_inicio: string;
    fecha_fin: string;
    fecha_creacion: string;
    usuario_creador?: string | null;
    fecha_cierre?: string | null;
    motivo_cierre?: string | null;
    fecha_actualizacion?: string | null;
    usuario_actualizacion?: string | null;
    observaciones?: string | null;
    created_at: string;
    updated_at: string;
}

export interface CrearPeriodo {
    nombre: string;
    fecha_inicio: string;
    fecha_fin: string;
}

export interface Materia {
    id: string;
    nombre: string;
    creditos: number;
    codigo: string;
    especialidad: string;
    semestre?: number | null;
    horas_teoricas?: number;
    horas_practicas?: number;
    estado: boolean;
    created_at: string;
    updated_at: string;
}

export interface CrearMateria {
    nombre: string;
    creditos: number;
    especialidad: string;
    codigo: string;
    semestre?: number | null;
}

export interface Estudiante {
    id: string;
    codigo: string;
    nombre: string;
    email?: string | null;
    telefono?: string | null;
    direccion?: string | null;
    fecha_nacimiento?: string | null;
    estado: boolean;
    fecha_registro: string;
    created_at: string;
    updated_at: string;
}

export interface Clase {
    id: string;
    materia_id: string;
    periodo_id: string;
    instructor: string;
    grupo: string;
    cupo_maximo?: number;
    cupo_actual?: number;
    aula?: string | null;
    estado: boolean;
    created_at: string;
    updated_at: string;
}

export interface ClaseDisponible extends Clase {
    materia_nombre: string;
    creditos: number;
    periodo_nombre: string;
    cupos_disponibles: number;
}

export interface Horario {
    id: string;
    clase_id: string;
    dia_semana: number;
    hora_inicio: string;
    hora_final: string;
    salon: string;
    tipo_clase?: string | null;
    frecuencia?: string | null;
    created_at: string;
    updated_at: string;
}

export interface Matricula {
    id: string;
    estudiante_id: string;
    clase_id: string;
    fecha_matricula: string;
    estado: boolean;
    tipo_matricula?: string | null;
    observaciones?: string | null;
    created_at: string;
    updated_at: string;
}

export interface MatriculaDetallada extends Matricula {
    estudiante_nombre: string;
    estudiante_codigo: string;
    grupo: string;
    instructor: string;
    materia_nombre: string;
    materia_codigo: string;
    periodo_nombre: string;
    periodo_id: string;
}

export interface Nota {
    id: string;
    clase_id: string;
    tipo_actividad: string;
    valor_nota: number;
    porcentaje: number;
    matricula_id: string;
    fecha_registro: string;
    observaciones?: string | null;
    created_at: string;
    updated_at: string;
}

export interface Usuario {
    id: string;
    nombre: string;
    email: string;
    rol: string;
    estado: boolean;
    created_at: string;
}

export interface NotaEstudiante {
    estudiante_id: string;
    estudiante_nombre: string;
    estudiante_codigo: string;
    materia_codigo: string;
    materia_nombre: string;
    grupo: string;
    tipo_actividad: string;
    valor_nota: number;
    porcentaje: number;
    nota_ponderada: number;
    periodo_id: string;
}

export interface Asistencia {
    id: string;
    matricula_id: string;
    fecha: string;
    estado: 'presente' | 'ausente' | 'tarde' | 'excusa';
    observaciones?: string | null;
}

export interface AsistenciaDetallada {
    id: string;
    matricula_id: string;
    estudiante_id: string;
    estudiante_nombre: string;
    estudiante_codigo: string;
    clase_id: string;
    materia_nombre: string;
    clase_instructor: string;
    fecha: string;
    estado: 'presente' | 'ausente' | 'tarde' | 'excusa';
    observaciones?: string | null;
}
