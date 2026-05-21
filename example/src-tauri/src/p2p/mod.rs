use libp2p::{
    gossipsub, identify, kad, mdns, relay, dcutr, autonat,
    swarm::{NetworkBehaviour, SwarmEvent},
    Multiaddr, PeerId, SwarmBuilder,
};
use futures::stream::StreamExt;
use serde::{Deserialize, Serialize};
use std::fs;
use std::sync::Arc;
use std::str::FromStr;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};
use tokio::sync::{mpsc, RwLock};

type GenericError = Box<dyn std::error::Error + Send + Sync>;

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct ChatMessage {
    pub id: String, pub sender_id: String, pub sender_name: String,
    pub content: String, pub topic: String, pub timestamp: String,
}

pub enum P2PCommand {
    SendMessage { topic: String, message: ChatMessage },
    Subscribe { topic: String },
    Dial { addr: String },
    Bootstrap,
}

pub struct P2PService {
    command_tx: mpsc::Sender<P2PCommand>,
    pub peer_id: String,
    listen_addrs: Arc<RwLock<Vec<String>>>,
}

#[derive(NetworkBehaviour)]
struct ChatBehaviour {
    gossipsub: gossipsub::Behaviour,
    mdns: mdns::tokio::Behaviour,
    kad: kad::Behaviour<kad::store::MemoryStore>,
    identify: identify::Behaviour,
    relay_client: relay::client::Behaviour,
    dcutr: dcutr::Behaviour,
    autonat: autonat::Behaviour,
}

impl P2PService {
    pub fn new(app_handle: AppHandle) -> Self {
        let (command_tx, mut command_rx) = mpsc::channel(256);
        let app_dir = app_handle.path().app_data_dir().unwrap_or_else(|_| std::path::PathBuf::from("."));
        let _ = fs::create_dir_all(&app_dir);
        let key_path = app_dir.join("libp2p_v2_final.key");

        let (local_key, peer_id) = if let Ok(bytes) = fs::read(&key_path) {
            if let Ok(keypair) = libp2p::identity::Keypair::from_protobuf_encoding(&bytes) {
                let pid = PeerId::from_public_key(&keypair.public());
                (keypair, pid)
            } else {
                let key = libp2p::identity::Keypair::generate_ed25519();
                let pid = PeerId::from_public_key(&key.public());
                (key, pid)
            }
        } else {
            let key = libp2p::identity::Keypair::generate_ed25519();
            let pid = PeerId::from_public_key(&key.public());
            if let Ok(bytes) = key.to_protobuf_encoding() { let _ = fs::write(&key_path, bytes); }
            (key, pid)
        };

        let peer_id_str = peer_id.to_string();
        let listen_addrs = Arc::new(RwLock::new(Vec::new()));
        let listen_addrs_clone = listen_addrs.clone();

        tauri::async_runtime::spawn(async move {
            loop {
                let key_clone = local_key.clone();
                let app_clone = app_handle.clone();
                let addrs_clone = listen_addrs_clone.clone();
                if let Err(e) = run_libp2p_node(app_clone, &mut command_rx, key_clone, addrs_clone).await {
                    eprintln!("P2P Fatal Error: {e:?}");
                    tokio::time::sleep(Duration::from_secs(5)).await;
                } else { break; }
            }
        });

        Self { command_tx, peer_id: peer_id_str, listen_addrs }
    }

    pub async fn get_listen_addrs(&self) -> Vec<String> { self.listen_addrs.read().await.clone() }
    pub async fn send_message(&self, topic: String, message: ChatMessage) -> Result<(), String> { let _ = self.command_tx.send(P2PCommand::SendMessage { topic, message }).await; Ok(()) }
    pub async fn subscribe(&self, topic: String) -> Result<(), String> { let _ = self.command_tx.send(P2PCommand::Subscribe { topic }).await; Ok(()) }
    pub async fn dial_manual(&self, addr: String) -> Result<(), String> { let _ = self.command_tx.send(P2PCommand::Dial { addr }).await; Ok(()) }
    pub async fn bootstrap(&self) -> Result<(), String> { let _ = self.command_tx.send(P2PCommand::Bootstrap).await; Ok(()) }
}

async fn run_libp2p_node(
    app: AppHandle,
    command_rx: &mut mpsc::Receiver<P2PCommand>,
    local_key: libp2p::identity::Keypair,
    listen_addrs: Arc<RwLock<Vec<String>>>,
) -> Result<(), GenericError> {
    let local_peer_id = PeerId::from_public_key(&local_key.public());
    
    // Construcción fluida para evitar errores de tipos genéricos en el builder
    let mut swarm = SwarmBuilder::with_existing_identity(local_key)
        .with_tokio()
        .with_tcp(Default::default(), libp2p::noise::Config::new, libp2p::yamux::Config::default)?
        .with_quic()
        .with_dns()?
        .with_relay_client(libp2p::noise::Config::new, libp2p::yamux::Config::default)?
        .with_behaviour(|key, relay_client| {
            let gossipsub = gossipsub::Behaviour::new(
                gossipsub::MessageAuthenticity::Signed(key.clone()),
                gossipsub::ConfigBuilder::default()
                    .flood_publish(true)
                    .validation_mode(gossipsub::ValidationMode::None)
                    .build()
                    .map_err(|e| std::io::Error::new(std::io::ErrorKind::Other, e.to_string()))?
            ).map_err(|e| std::io::Error::new(std::io::ErrorKind::Other, e.to_string()))?;
            
            let mdns = mdns::tokio::Behaviour::new(mdns::Config::default(), local_peer_id)?;
            let mut kad = kad::Behaviour::new(local_peer_id, kad::store::MemoryStore::new(local_peer_id));
            kad.set_mode(Some(kad::Mode::Server));
            
            let identify = identify::Behaviour::new(identify::Config::new("/academy/1.0.0".into(), key.public()));
            let dcutr = dcutr::Behaviour::new(local_peer_id);
            let autonat = autonat::Behaviour::new(local_peer_id, Default::default());

            Ok(ChatBehaviour { 
                gossipsub, mdns, kad, identify, 
                relay_client, dcutr, autonat 
            })
        })?
        .build();

    // Escucha en IPv4 e IPv6 con manejo de errores
    if let Err(e) = swarm.listen_on("/ip4/0.0.0.0/tcp/0".parse()?) {
        let _ = app.emit("p2p-debug-msg", format!("❌ Error listen TCP IPv4: {}", e));
    }
    if let Err(e) = swarm.listen_on("/ip4/0.0.0.0/udp/0/quic-v1".parse()?) {
        let _ = app.emit("p2p-debug-msg", format!("❌ Error listen QUIC IPv4: {}", e));
    }
    if let Err(e) = swarm.listen_on("/ip6/::/tcp/0".parse()?) {
        let _ = app.emit("p2p-debug-msg", format!("⚠️ Error listen TCP IPv6 (ignorado): {}", e));
    }

    let _ = app.emit("p2p-debug-msg", "🌐 Red Academy Iniciada");

    // Nodos de Bootstrap y Relays Públicos
    let bootstrap_nodes = [
        "/dnsaddr/bootstrap.libp2p.io/p2p/QmNnoo2uR3HUEqzdu1Y6uzcCDfJDL5m1dVmKyXCCv48Ceu",
        "/ip4/147.75.80.110/tcp/4001/p2p/QmbLHAnMoWntvjz9ch96W3vQfQzNoEpxiwsbsXdqX6VNbM",
        "/ip4/147.75.80.110/udp/4001/quic-v1/p2p/QmbLHAnMoWntvjz9ch96W3vQfQzNoEpxiwsbsXdqX6VNbM",
        "/dns4/relay.libp2p.io/tcp/443/p2p/QmWDn2LY8nS77MhSgU9B4m95S7CQu2T95S7CQu2T95S7CQ", 
    ];
    
    for n in bootstrap_nodes {
        if let Ok(m) = Multiaddr::from_str(n) {
            let mut m_clone = m.clone();
            if let Some(libp2p::multiaddr::Protocol::P2p(peer_id)) = m_clone.pop() {
                swarm.behaviour_mut().kad.add_address(&peer_id, m_clone);
            }
            let _ = swarm.dial(m.clone());
        }
    }
    
    let _ = swarm.behaviour_mut().kad.bootstrap();

    let mut maintenance_timer = tokio::time::interval(Duration::from_secs(15));
    let mut relay_check_timer = tokio::time::interval(Duration::from_secs(45));

    loop {
        tokio::select! {
            Some(cmd) = command_rx.recv() => match cmd {
                P2PCommand::SendMessage { topic, message } => {
                    if let Ok(data) = serde_json::to_vec(&message) {
                        let _ = swarm.behaviour_mut().gossipsub.publish(gossipsub::IdentTopic::new(topic), data);
                    }
                }
                P2PCommand::Subscribe { topic } => {
                    let _ = swarm.behaviour_mut().gossipsub.subscribe(&gossipsub::IdentTopic::new(topic));
                }
                P2PCommand::Dial { addr } => {
                    if let Ok(m) = Multiaddr::from_str(&addr) {
                        let _ = swarm.dial(m);
                        let _ = app.emit("p2p-debug-msg", format!("📞 Marcando: {}", addr.get(..15).unwrap_or(&addr)));
                    }
                }
                P2PCommand::Bootstrap => {
                    let _ = swarm.behaviour_mut().kad.bootstrap();
                    let _ = app.emit("p2p-debug-msg", "⚡ Bootstrap manual...");
                }
            },
            _ = maintenance_timer.tick() => {
                let count = swarm.connected_peers().count();
                let _ = app.emit("p2p-debug-msg", format!("Pares activos: {}", count));
                if count == 0 {
                    let _ = swarm.behaviour_mut().kad.bootstrap();
                }
            }
            _ = relay_check_timer.tick() => {
                let has_circuit = listen_addrs.read().await.iter().any(|a| a.contains("p2p-circuit"));
                if !has_circuit {
                    let _ = app.emit("p2p-debug-msg", "🛡️ Buscando Relay...");
                }
            }
            event = swarm.select_next_some() => match event {
                SwarmEvent::Behaviour(ChatBehaviourEvent::Gossipsub(gossipsub::Event::Message { message, .. })) => {
                    if let Ok(msg) = serde_json::from_slice::<ChatMessage>(&message.data) {
                        let _ = app.emit("p2p-message-received", msg);
                    }
                }
                SwarmEvent::NewListenAddr { address, .. } => {
                    let full = format!("{}/p2p/{}", address, local_peer_id);
                    if !address.to_string().contains("127.0.0.1") {
                        listen_addrs.write().await.push(full.clone());
                        let _ = app.emit("p2p-listen-addr", full);
                        let _ = app.emit("p2p-debug-msg", format!("📍 Escuchando en: {}", address));
                    }
                }
                SwarmEvent::ConnectionEstablished { peer_id, .. } => {
                    let _ = app.emit("p2p-debug-msg", format!("✅ Conexión: {}", peer_id.to_string().get(..6).unwrap_or("???")));
                }
                SwarmEvent::OutgoingConnectionError { peer_id, error, .. } => {
                    let pid_str = peer_id.map(|p| p.to_string()).unwrap_or_else(|| "desconocido".to_string());
                    let _ = app.emit("p2p-debug-msg", format!("❌ Error con {}: {:?}", pid_str.get(..6).unwrap_or(&pid_str), error));
                }
                SwarmEvent::Behaviour(ChatBehaviourEvent::RelayClient(relay_event)) => {
                    match relay_event {
                        relay::client::Event::ReservationReqAccepted { relay_peer_id, .. } => {
                            let _ = app.emit("p2p-debug-msg", format!("★ RELAY ACEPTADO: {}", relay_peer_id.to_string().get(..6).unwrap_or("")));
                        }
                        _ => {}
                    }
                }
                SwarmEvent::Behaviour(ChatBehaviourEvent::Autonat(autonat::Event::StatusChanged { new, .. })) => {
                    let _ = app.emit("p2p-debug-msg", format!("🛡️ NAT: {:?}", new));
                }
                _ => {}
            }
        }
    }
}
