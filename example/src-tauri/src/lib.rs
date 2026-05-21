mod database;
mod error;
mod handler;
mod modelos;
mod repository;
mod service;
mod validation;

pub mod p2p;

use crate::database::base_datos::init_db;
use crate::handler::{
    materia_handler::{
        crear_materia_handler_command, eliminar_materia_handler_command,
        obtener_materia_handler_command, actualizar_materia_handler_command,
    },
    periodo_handler::{
        crear_periodo_handler_command, delete_periodo_handler_command,
        obtener_periodo_handler_command, update_periodo_handler_command,
    },
    estudiante_handler::{
        crear_estudiante_handler_command, obtener_estudiante_handler_command,
        actualizar_estudiante_handler_command, eliminar_estudiante_handler_command,
    },
    clase_handler::{
        crear_clase_handler_command, obtener_clase_handler_command,
        obtener_clases_por_periodo_handler_command,
        actualizar_clase_handler_command, eliminar_clase_handler_command,
    },
    horario_handler::{
        crear_horario_handler_command, obtener_horario_handler_command,
        eliminar_horario_handler_command, actualizar_horario_handler_command,
    },
    matricula_handler::{
        crear_matricula_handler_command, obtener_matricula_handler_command,
        eliminar_matricula_handler_command, actualizar_matricula_handler_command,
        obtener_matriculas_detalladas_handler_command,
    },
    nota_handler::{
        crear_nota_handler_command, obtener_nota_handler_command,
        actualizar_nota_handler_command, eliminar_nota_handler_command,
        guardar_notas_batch_handler_command,
    },
    asistencia_handler::{
        registrar_asistencia_handler_command,
        obtener_asistencia_clase_fecha_handler_command,
        obtener_asistencia_estudiante_handler_command,
    },
    usuario_handler::{
        crear_usuario_handler_command, obtener_usuario_handler_command,
        actualizar_usuario_handler_command, eliminar_usuario_handler_command,
    },
    vista_handler::{
        obtener_clases_disponibles_handler_command,
        obtener_notas_estudiante_handler_command,
        obtener_periodo_activo_handler_command,
    },
    chat_handler::{
        send_p2p_message_command,
        subscribe_p2p_topic_command,
        dial_manual_command,
        get_p2p_identity_command,
        get_p2p_listen_addrs_command,
        bootstrap_network_command,
    },
};
use crate::p2p::P2PService;
use std::fs;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_sql::Builder::default().build())
        .setup(|app| {
            let handle = app.handle().clone();
            
            // Inicializar base de datos con manejo de errores
            let app_dir = handle.path().app_data_dir().unwrap_or_else(|_| std::path::PathBuf::from("."));
            let _ = fs::create_dir_all(&app_dir);
            let db_path = app_dir.join("app.db");
            let db_url = format!("sqlite:{}", db_path.to_string_lossy());
            
            tauri::async_runtime::block_on(async {
                match init_db(&db_url).await {
                    Ok(pool) => {
                        app.manage(pool);
                        println!("DB OK");
                    },
                    Err(e) => eprintln!("DB Error: {:?}", e),
                }
            });

            // Inicializar P2P Service
            let p2p_service = P2PService::new(handle);
            app.manage(p2p_service);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            //Periodos
            crear_periodo_handler_command,
            obtener_periodo_handler_command,
            update_periodo_handler_command,
            delete_periodo_handler_command,
            //Materias
            crear_materia_handler_command,
            obtener_materia_handler_command,
            eliminar_materia_handler_command,
            actualizar_materia_handler_command,
            //Estudiantes
            crear_estudiante_handler_command,
            obtener_estudiante_handler_command,
            actualizar_estudiante_handler_command,
            eliminar_estudiante_handler_command,
            //Clases
            crear_clase_handler_command,
            obtener_clase_handler_command,
            obtener_clases_por_periodo_handler_command,
            actualizar_clase_handler_command,
            eliminar_clase_handler_command,
            //Horarios
            crear_horario_handler_command,
            obtener_horario_handler_command,
            eliminar_horario_handler_command,
            actualizar_horario_handler_command,
            //Matriculas
            crear_matricula_handler_command,
            obtener_matricula_handler_command,
            eliminar_matricula_handler_command,
            actualizar_matricula_handler_command,
            obtener_matriculas_detalladas_handler_command,
            //Notas
            crear_nota_handler_command,
            obtener_nota_handler_command,
            actualizar_nota_handler_command,
            eliminar_nota_handler_command,
            guardar_notas_batch_handler_command,
            //Asistencia
            registrar_asistencia_handler_command,
            obtener_asistencia_clase_fecha_handler_command,
            obtener_asistencia_estudiante_handler_command,
            //Usuarios
            crear_usuario_handler_command,
            obtener_usuario_handler_command,
            actualizar_usuario_handler_command,
            eliminar_usuario_handler_command,
            //Vistas
            obtener_clases_disponibles_handler_command,
            obtener_notas_estudiante_handler_command,
            obtener_periodo_activo_handler_command,
            //Chat P2P
            send_p2p_message_command,
            subscribe_p2p_topic_command,
            dial_manual_command,
            get_p2p_identity_command,
            get_p2p_listen_addrs_command,
            bootstrap_network_command,
        ])
        .run(tauri::generate_context!())
        .expect("error iniciar aplicacion...!");
}
