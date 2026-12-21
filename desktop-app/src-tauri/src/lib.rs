// La app es casi 100% frontend: el WebView (WebView2 en Windows) habla directo
// con Supabase (REST + Realtime por WebSocket). Rust solo arranca la ventana y
// ofrece dos ayudas: abrir enlaces en el navegador y abrir IAs en ventanas propias.
use tauri::{AppHandle, Manager, Url, WebviewUrl, WebviewWindowBuilder};

// Se presenta como Edge para que los sitios de IA no lo traten como un visor incrustado.
const BROWSER_UA: &str = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";

fn https_url(raw: &str) -> Result<Url, String> {
    let u: Url = raw.parse().map_err(|_| "Dirección no válida".to_string())?;
    if u.scheme() != "https" {
        return Err("Solo se permiten enlaces https".into());
    }
    Ok(u)
}

/// Abre un enlace https en el navegador predeterminado del sistema.
#[tauri::command]
fn open_external(url: String) -> Result<(), String> {
    let u = https_url(&url)?;
    #[cfg(target_os = "windows")]
    let r = std::process::Command::new("rundll32").args(["url.dll,FileProtocolHandler", u.as_str()]).spawn();
    #[cfg(target_os = "macos")]
    let r = std::process::Command::new("open").arg(u.as_str()).spawn();
    #[cfg(all(unix, not(target_os = "macos")))]
    let r = std::process::Command::new("xdg-open").arg(u.as_str()).spawn();
    r.map(|_| ()).map_err(|e| e.to_string())
}

/// Abre (o enfoca) un sitio de IA en una ventana propia. Comparte las cookies de la app, así que la sesión se conserva.
#[tauri::command]
async fn open_ai_window(app: AppHandle, label: String, title: String, url: String) -> Result<(), String> {
    if !label.starts_with("ia-") || !label.chars().all(|c| c.is_ascii_alphanumeric() || c == '-') {
        return Err("Nombre de ventana no válido".into());
    }
    if let Some(w) = app.get_webview_window(&label) {
        let _ = w.unminimize();
        let _ = w.show();
        return w.set_focus().map_err(|e| e.to_string());
    }
    let u = https_url(&url)?;
    WebviewWindowBuilder::new(&app, label, WebviewUrl::External(u))
        .title(title)
        .inner_size(1100.0, 780.0)
        .min_inner_size(520.0, 420.0)
        .user_agent(BROWSER_UA)
        .build()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![open_external, open_ai_window])
        .run(tauri::generate_context!())
        .expect("error al iniciar AI Sync Workspace");
}
