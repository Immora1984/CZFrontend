import { useEffect, useState, useCallback, useRef } from 'react';
import websocketService from '../services/websocket';

export const useWebSocket = () => {
    const [connected, setConnected] = useState(false);
    const [progress, setProgress] = useState(null);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const isMounted = useRef(true);
    const isConnectedRef = useRef(false);

    const onProgress = useCallback((data) => {
        console.log('📊📊📊 onProgress CALLED with data:', data);
        if (isMounted.current) {
            setProgress(data);
            if (data.status === 'SUCCESS' || data.status === 'COMPLETED') {
                setIsLoading(false);
            }
            if (data.status === 'ERROR') {
                setIsLoading(false);
            }
        }
    }, []);

    const onResult = useCallback((data) => {
        if (isMounted.current) {
            console.log('✅ Setting result:', data);
            setResult(data);
            setIsLoading(false);
        }
    }, []);

    const onError = useCallback((data) => {
        if (isMounted.current) {
            console.error('❌ Setting error:', data);
            setError(data);
            setIsLoading(false);
        }
    }, []);

    const connect = useCallback((sessionId) => {
        if (!sessionId) {
            sessionId = localStorage.getItem('sessionId');
        }
        if (!sessionId) {
            console.warn('No sessionId provided');
            return;
        }

        // Проверяем, не подключены ли уже с этим sessionId
        if (websocketService.isConnected() && websocketService.getSessionId() === sessionId) {
            console.log('Already connected with this sessionId');
            setConnected(true);
            return;
        }

        // Если подключены с другим sessionId, отключаемся
        if (websocketService.isConnected()) {
            websocketService.disconnect();
        }

        console.log('🔌 Connecting WebSocket with sessionId:', sessionId);
        websocketService.connect(sessionId, onProgress, onResult, onError);
    }, [onProgress, onResult, onError]);

    const disconnect = useCallback(() => {
        websocketService.disconnect();
        setConnected(false);
        isConnectedRef.current = false;
    }, []);

    const requestProgress = useCallback(() => {
        if (websocketService.isConnected()) {
            websocketService.requestProgress();
        } else {
            console.warn('Cannot request progress - not connected');
        }
    }, []);

    const checkConnection = useCallback(() => {
        const isConnected = websocketService.isConnected();
        if (isConnected !== isConnectedRef.current) {
            isConnectedRef.current = isConnected;
            setConnected(isConnected);
        }
    }, []);



    useEffect(() => {
        isMounted.current = true;
        const interval = setInterval(checkConnection, 1000);

        return () => {
            isMounted.current = false;
            clearInterval(interval);
            // Не отключаемся при размонтировании, если это не последний компонент
        };
    }, [checkConnection]);


    return {
        connected,
        progress,
        result,
        error,
        isLoading,
        setIsLoading,
        connect,
        disconnect,
        requestProgress,
        getSessionId: websocketService.getSessionId.bind(websocketService)
    };
};