use crate::p2p::{ChatMessage, P2PService};
use tauri::State;

#[tauri::command]
pub async fn send_p2p_message_command(
    service: State<'_, P2PService>,
    topic: String,
    message: ChatMessage,
) -> Result<(), String> {
    service.send_message(topic, message).await
}

#[tauri::command]
pub async fn bootstrap_network_command(
    service: State<'_, P2PService>,
) -> Result<(), String> {
    service.bootstrap().await
}

#[tauri::command]
pub async fn get_p2p_identity_command(
    service: State<'_, P2PService>,
) -> Result<String, String> {
    Ok(service.peer_id.clone())
}

#[tauri::command]
pub async fn get_p2p_listen_addrs_command(
    service: State<'_, P2PService>,
) -> Result<Vec<String>, String> {
    Ok(service.get_listen_addrs().await)
}

#[tauri::command]
pub async fn dial_manual_command(
    service: State<'_, P2PService>,
    addr: String,
) -> Result<(), String> {
    service.dial_manual(addr).await
}

#[tauri::command]
pub async fn subscribe_p2p_topic_command(
    service: State<'_, P2PService>,
    topic: String,
) -> Result<(), String> {
    service.subscribe(topic).await
}
