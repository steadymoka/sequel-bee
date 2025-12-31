mod commands;
mod database;
mod errors;

use commands::*;
use database::create_connection_manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Create app state
    let app_state = AppState {
        connection_manager: create_connection_manager(),
    };

    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .manage(app_state)
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            greet,
            test_connection,
            connect,
            disconnect,
            is_connected,
            get_databases,
            get_tables,
            get_table_structure,
            execute_query,
            get_table_data,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
