import { useState, useEffect, useRef } from "react";
import styles from "./StudentChat.module.css";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

interface Message {
    id: string; sender_id: string; sender_name: string; content: string; topic: string; timestamp: string;
}

function generateId() { return Math.random().toString(36).substring(7); }

export function StudentChatCard({ onClick }: { onClick: () => void }) {
    const [peers, setPeers] = useState(0);
    const [status, setStatus] = useState<"red" | "yellow" | "green">("red");
    const [myId, setMyId] = useState("");

    useEffect(() => {
        invoke<string>("get_p2p_identity_command").then(setMyId).catch(console.error);
        const un = listen<string>("p2p-debug-msg", (e) => {
            if (e.payload.includes("Iniciada") || e.payload.includes("Buscando")) setStatus("yellow");
            if (e.payload.includes("activos:")) {
                const count = parseInt(e.payload.split(":")[1].trim());
                setPeers(count);
                setStatus(count > 0 ? "green" : "yellow");
            }
        });
        return () => { un.then(f => f()); };
    }, []);

    return (
        <div className={`${styles.card}`} onClick={onClick}>
            <div className={styles.header}>
                <div className={styles.headerInfo}>
                    <h3 className={styles.title}>Academy Chat</h3>
                    <p className={styles.subtitle}>Red P2P Estudiantil</p>
                </div>
                <div className={`${styles.statusIndicator} ${styles[status]}`}></div>
            </div>
            
            <div className={styles.footer}>
                <div className={styles.usersCount}>
                    <div className={styles.dot}></div>
                    <span>{peers} pares</span>
                </div>
                <div className={styles.peerIdHash}>
                    {myId ? `${myId.substring(0, 6)}...${myId.substring(myId.length - 4)}` : "---"}
                </div>
            </div>
        </div>
    );
}

export function ChatPopup({ isOpen, onClose, topic = "global" }: { isOpen: boolean; onClose: () => void; topic?: string }) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState("");
    const [debugMsgs, setDebugMsgs] = useState<string[]>(["Iniciando sistema..."]);
    const [myId, setMyId] = useState("");
    const [ips, setIps] = useState<string[]>([]);
    const [showSettings, setShowSettings] = useState(false);
    const [isTermMin, setIsTermMin] = useState(true);
    const [targetId, setTargetId] = useState("");
    const [currentTopic, setCurrentTopic] = useState(topic);
    const endRef = useRef<HTMLDivElement>(null);
    const termRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const load = async () => {
            try {
                const id = await invoke<string>("get_p2p_identity_command");
                setMyId(id);
                const addr = await invoke<string[]>("get_p2p_listen_addrs_command");
                setIps(addr);
            } catch (e) { console.error(e); }
        };
        load();
        invoke("subscribe_p2p_topic_command", { topic: currentTopic });
        
        const unMsg = listen<Message>("p2p-message-received", (e) => {
            if (e.payload.topic === currentTopic) setMessages(prev => [...prev, e.payload]);
        });
        const unDebug = listen<string>("p2p-debug-msg", (e) => {
            setDebugMsgs(prev => [...prev, e.payload].slice(-50));
        });
        const unAddr = listen<string>("p2p-listen-addr", (e) => {
            setIps(prev => prev.includes(e.payload) ? prev : [...prev, e.payload]);
        });
        
        return () => { 
            unMsg.then(f => f()); 
            unDebug.then(f => f()); 
            unAddr.then(f => f());
        };
    }, [isOpen, currentTopic]);

    useEffect(() => { 
        endRef.current?.scrollIntoView({ behavior: "smooth" }); 
        if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight;
    }, [messages, debugMsgs]);

    const send = async () => {
        if (!inputText.trim()) return;
        const m: Message = { 
            id: generateId(), 
            sender_id: myId, 
            sender_name: localStorage.getItem("chat_username") || "Estudiante", 
            content: inputText, 
            topic: currentTopic, 
            timestamp: new Date().toISOString() 
        };
        setMessages(prev => [...prev, m]);
        setInputText("");
        await invoke("send_p2p_message_command", { topic: currentTopic, message: m });
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setDebugMsgs(prev => [...prev, `✓ Copiado: ${text.substring(0,10)}...`]);
    };

    const startPrivate = async () => {
        if (!targetId) return;
        
        let finalPeerId = targetId;
        // Si es una multiaddr completa (contiene /p2p/), extraemos solo el PeerID
        if (targetId.includes("/p2p/")) {
            finalPeerId = targetId.split("/p2p/").pop() || targetId;
            // Intentamos conectar físicamente a la dirección completa
            setDebugMsgs(prev => [...prev, `📞 Intentando conexión física a Multiaddr...`]);
            await invoke("dial_manual_command", { addr: targetId }).catch(e => {
                setDebugMsgs(prev => [...prev, `❌ Error dial: ${e}`]);
            });
        }

        const privTopic = `private-${[myId, finalPeerId].sort().join("-")}`;
        setCurrentTopic(privTopic);
        setMessages([]);
        setShowSettings(false);
        setDebugMsgs(prev => [...prev, `🔒 Cambiado a canal privado con ${finalPeerId.substring(0,8)}`]);
    };

    const triggerBootstrap = async () => {
        setDebugMsgs(prev => [...prev, "⚡ Forzando reconexión..."]);
        await invoke("bootstrap_network_command");
    };

    if (!isOpen) return null;

    return (
        <div className={styles.popupOverlay} onClick={onClose}>
            <div className={styles.chatContainer} onClick={e => e.stopPropagation()}>
                <div className={styles.chatHeader}>
                    <div className={styles.headerInfo} onClick={() => setShowSettings(!showSettings)}>
                        <h3 className={styles.chatTitle}>
                            {currentTopic === "global" ? (
                                <><span className={styles.globalBadge}>Global</span> Academy Chat</>
                            ) : (
                                <><span className={styles.globalBadge} style={{background: '#a855f7'}}>Privado</span> Con pares</>
                            )}
                        </h3>
                        <div className={styles.statusSub}>{showSettings ? "← Volver al chat" : "Ajustes de Red P2P"}</div>
                    </div>
                    <div className={styles.actionButtons}>
                        {currentTopic !== "global" && (
                            <button className={styles.bootstrapBtn} onClick={() => setCurrentTopic("global")}>Ir a Global</button>
                        )}
                        <button className={styles.closeBtn} onClick={onClose}>✕</button>
                    </div>
                </div>

                {showSettings ? (
                    <div className={styles.settingsPanel}>
                        <div className={styles.settingGroup}>
                            <label>TU IDENTIDAD P2P (PEER ID)</label>
                            <div className={styles.copyRow} onClick={() => copyToClipboard(myId)}>
                                <code className={styles.code}>{myId || "Generando..."}</code>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>
                            </div>
                            <p className={styles.hint}>Comparte este ID para que otros puedan hablarte privado.</p>
                        </div>

                        <div className={styles.settingGroup}>
                            <label>INICIAR CHAT PRIVADO</label>
                            <div className={styles.inputRow}>
                                <input className={styles.settingInput} placeholder="Pega el PeerID del compañero..." value={targetId} onChange={e => setTargetId(e.target.value)} />
                                <button className={styles.actionBtn} onClick={startPrivate}>CONECTAR</button>
                            </div>
                        </div>

                        <div className={styles.settingGroup}>
                            <label>MIS DIRECCIONES DE ESCUCHA</label>
                            <div className={styles.listenAddrsList}>
                                {ips.length > 0 ? ips.map(ip => (
                                    <div key={ip} className={styles.addrItem} onClick={() => copyToClipboard(ip)}>
                                        <span className={styles.addrText}>{ip}</span>
                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>
                                    </div>
                                )) : <div className={styles.hint}>Buscando interfaces de red...</div>}
                            </div>
                        </div>

                        <div className={styles.settingGroup}>
                            <button className={styles.bootstrapBtn} onClick={triggerBootstrap}>FORZAR BOOTSTRAP (RECONECTAR)</button>
                        </div>
                    </div>
                ) : (
                    <div className={styles.messagesArea}>
                        {messages.length === 0 && (
                            <div className={styles.emptyState}>
                                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                                <p>Conectado a la red P2P.<br/>Escribe algo para empezar.</p>
                            </div>
                        )}
                        {messages.map(m => (
                            <div key={m.id} className={`${styles.messageWrapper} ${m.sender_id === myId ? styles.wrapperMe : styles.wrapperPeer}`}>
                                <div className={styles.senderLabel}>
                                    {m.sender_id === myId ? "Tú" : m.sender_name} 
                                    <span className={styles.timeLabel}> • {new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                </div>
                                <div className={`${styles.messageBubble} ${m.sender_id === myId ? styles.bubbleMe : styles.bubblePeer}`}>
                                    {m.content}
                                </div>
                            </div>
                        ))}
                        <div ref={endRef} />
                    </div>
                )}

                <div className={styles.miniTerminal}>
                    <div className={styles.terminalHeader} onClick={() => setIsTermMin(!isTermMin)}>
                        <div style={{display:'flex', alignItems:'center', gap:'8px'}}>
                            <div className={styles.dot}></div>
                            P2P NETWORK LOGS
                        </div>
                        <span style={{cursor:'pointer'}}>{isTermMin ? "[+]" : "[-]"}</span>
                    </div>
                    {!isTermMin && (
                        <div className={styles.terminalBody} ref={termRef}>
                            {debugMsgs.map((m, i) => (
                                <div key={i} className={styles.logLine}>
                                    <span className={styles.prompt}>$</span>
                                    <span className={m.includes("✓") || m.includes("✅") ? styles.logSuccess : m.includes("❌") ? styles.logError : ""}>
                                        {m}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className={styles.inputArea}>
                    <input className={styles.input} placeholder="Escribe un mensaje seguro..." value={inputText} onChange={e => setInputText(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} />
                    <button className={styles.sendBtn} onClick={send}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                    </button>
                </div>
            </div>
        </div>
    );
}

