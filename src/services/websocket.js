import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class WebSocketService {
    constructor() {
        this.client = null;
        this.connected = false;
        this.subscriptions = new Map();
        this.sessionId = null;
        this.onProgress = null;
        this.onResult = null;
        this.onError = null;
        this.isConnecting = false;
        this.shouldReconnect = true;
    }

    connect(sessionId, onProgress, onResult, onError) {
        if (this.connected && this.sessionId === sessionId) {
            console.log('Already connected with sessionId:', sessionId);
            this.onProgress = onProgress;
            this.onResult = onResult;
            this.onError = onError;
            return;
        }

        if (this.isConnecting || this.connected) {
            console.log('Disconnecting existing connection');
            this.disconnect();
        }

        this.sessionId = sessionId;
        this.onProgress = onProgress;
        this.onResult = onResult;
        this.onError = onError;
        this.isConnecting = true;
        this.shouldReconnect = true;

        console.log('🔌 Connecting WebSocket with sessionId:', sessionId);

        const socket = new SockJS('http://localhost:8080/connect');

        this.client = new Client({
            webSocketFactory: () => socket,
            // ❌ Убираем connectHeaders – они не нужны для публичных топиков
            debug: (str) => console.log('STOMP:', str),
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
            onConnect: () => {
                console.log('✅ WebSocket connected!');
                this.connected = true;
                this.isConnecting = false;

                // ✅ Подписка на публичный топик прогресса
                const progressTopic = `/topic/progress-${this.sessionId}`;
                const progressSub = this.client.subscribe(
                    progressTopic,
                    (message) => {
                        try {
                            const data = JSON.parse(message.body);
                            console.log('📊 Progress received:', data);
                            if (this.onProgress) {
                                this.onProgress(data);
                            }
                        } catch (e) {
                            console.error('Error parsing progress:', e);
                        }
                    }
                );
                this.subscriptions.set('progress', progressSub);

                // (Опционально) подписки на результат/ошибки – если они используются
                // Но они не нужны, потому что весь прогресс идёт в топик
                // Можно удалить, чтобы не засорять логи

                // Запрашиваем текущий прогресс после подключения
                setTimeout(() => {
                    this.requestProgress();
                }, 500);
            },
            onDisconnect: () => {
                console.log('❌ WebSocket disconnected!');
                this.connected = false;
                this.isConnecting = false;
                if (this.shouldReconnect && this.sessionId) {
                    console.log('🔄 Scheduling reconnection...');
                    setTimeout(() => {
                        if (this.shouldReconnect && this.sessionId) {
                            this.connect(this.sessionId, this.onProgress, this.onResult, this.onError);
                        }
                    }, 5000);
                }
            },
            onStompError: (frame) => {
                console.error('STOMP error:', frame);
                this.isConnecting = false;
                if (this.onError) {
                    this.onError({
                        status: 'ERROR',
                        message: 'Connection error'
                    });
                }
            }
        });

        this.client.activate();
    }

    disconnect() {
        this.shouldReconnect = false;
        if (this.client) {
            this.subscriptions.forEach((sub) => {
                try { sub.unsubscribe(); } catch (e) { console.warn('Error unsubscribing:', e); }
            });
            this.subscriptions.clear();
            try { this.client.deactivate(); } catch (e) { console.warn('Error deactivating client:', e); }
            this.connected = false;
            this.isConnecting = false;
            this.sessionId = null;
        }
    }

    requestProgress() {
        if (!this.connected || !this.client) {
            console.warn('Cannot request progress - not connected');
            return;
        }
        try {
            const sessionId = this.sessionId || localStorage.getItem('sessionId');
            this.client.publish({
                destination: '/app/progress',
                body: JSON.stringify({ sessionId: sessionId })
            });
            console.log('📤 Progress request sent with sessionId:', sessionId);
        } catch (error) {
            console.error('Error requesting progress:', error);
        }
    }

    isConnected() {
        return this.connected;
    }

    getSessionId() {
        return this.sessionId || localStorage.getItem('sessionId');
    }
}

const websocketService = new WebSocketService();
export default websocketService;