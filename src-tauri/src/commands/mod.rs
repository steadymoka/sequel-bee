// Commands module - Tauri IPC commands

/// Simple greet command for testing
#[tauri::command]
pub fn greet(name: &str) -> String {
    format!("Hello, {}! Welcome to Sequel Bee.", name)
}
