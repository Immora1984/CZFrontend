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
        // Если уже подключены с этим sessionId, просто обновляем колбэки
        if (this.connected && this.sessionId === sessionId) {
            console.log('Already connected with sessionId:', sessionId);
            this.onProgress = onProgress;
            this.onResult = onResult;
            this.onError = onError;
            return;
        }

        // Если подключаемся с другим sessionId, отключаемся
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
            debug: (str) => console.log('STOMP:', str),
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
            onConnect: () => {
                console.log('✅ WebSocket connected!');
                this.connected = true;
                this.isConnecting = false;

                // Подписка на прогресс
                const progressSub = this.client.subscribe(
                    `/user/queue/progress`,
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

                // Подписка на результат
                const resultSub = this.client.subscribe(
                    `/user/queue/result`,
                    (message) => {
                        try {
                            const data = JSON.parse(message.body);
                            console.log('✅ Result received:', data);
                            if (this.onResult) {
                                this.onResult(data);
                            }
                        } catch (e) {
                            console.error('Error parsing result:', e);
                        }
                    }
                );
                this.subscriptions.set('result', resultSub);

                // Подписка на ошибки
                const errorSub = this.client.subscribe(
                    `/user/queue/error`,
                    (message) => {
                        try {
                            const data = JSON.parse(message.body);
                            console.error('❌ Error received:', data);
                            if (this.onError) {
                                this.onError(data);
                            }
                        } catch (e) {
                            console.error('Error parsing error:', e);
                        }
                    }
                );
                this.subscriptions.set('error', errorSub);

                const testSub = this.client.subscribe(
                    `/topic/progress-${this.sessionId}`,
                    (message) => {
                        try {
                            const data = JSON.parse(message.body);
                            console.log('🧪 TEST TOPIC PROGRESS RECEIVED:', data);
                            if (this.onProgress) {
                                this.onProgress(data);
                            }
                        } catch (e) {
                            console.error('Error parsing test progress:', e);
                        }
                    }
                );
                this.subscriptions.set('test', testSub);

                // Запрашиваем текущий прогресс
                setTimeout(() => {
                    this.requestProgress();
                }, 500);
            },
            onDisconnect: () => {
                console.log('❌ WebSocket disconnected!');
                this.connected = false;
                this.isConnecting = false;

                // Если нужно переподключиться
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
                try {
                    sub.unsubscribe();
                } catch (e) {
                    console.warn('Error unsubscribing:', e);
                }
            });
            this.subscriptions.clear();

            try {
                this.client.deactivate();
            } catch (e) {
                console.warn('Error deactivating client:', e);
            }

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