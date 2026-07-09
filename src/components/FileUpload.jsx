import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import apiService from '../services/api';
import ProgressBar from './ProgressBar';
import './FileUpload.css';

const FileUpload = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [taskId, setTaskId] = useState(null);
    const [uploadError, setUploadError] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [selectedColumns, setSelectedColumns] = useState([]);
    const [isColumnSelectionOpen, setIsColumnSelectionOpen] = useState(false);

    const {
        connected,
        progress,
        result,
        error,
        isLoading,
        setIsLoading,
        connect,
        requestProgress
    } = useWebSocket();

    // Все доступные колонки
    const allColumns = [
        { id: 'CIS', label: 'CIS' },
        { id: 'GTIN', label: 'GTIN' },
        { id: 'Product Name', label: 'Product Name' },
        { id: 'Product Group', label: 'Product Group' },
        { id: 'Product Group ID', label: 'Product Group ID' },
        { id: 'Brand', label: 'Brand' },
        { id: 'TN VED EAES', label: 'TN VED EAES' },
        { id: 'TN VED EAES Group', label: 'TN VED EAES Group' },
        { id: 'Manufacturer Name', label: 'Manufacturer Name' },
        { id: 'Manufacturer INN', label: 'Manufacturer INN' },
        { id: 'Producer Name', label: 'Producer Name' },
        { id: 'Producer INN', label: 'Producer INN' },
        { id: 'Owner Name', label: 'Owner Name' },
        { id: 'Owner INN', label: 'Owner INN' },
        { id: 'Status', label: 'Status' },
        { id: 'Status Ex', label: 'Status Ex' },
        { id: 'Withdraw Reason', label: 'Withdraw Reason' },
        { id: 'Mark Withdraw', label: 'Mark Withdraw' },
        { id: 'Is Tracking', label: 'Is Tracking' },
        { id: 'Is Multiple Sales', label: 'Is Multiple Sales' },
        { id: 'CIS Tracking Type', label: 'CIS Tracking Type' },
        { id: 'Package Type', label: 'Package Type' },
        { id: 'General Package Type', label: 'General Package Type' },
        { id: 'Emission Type', label: 'Emission Type' },
        { id: 'Emission Date', label: 'Emission Date' },
        { id: 'Application Date', label: 'Application Date' },
        { id: 'Introduced Date', label: 'Introduced Date' },
        { id: 'Produced Date', label: 'Produced Date' },
        { id: 'Certificate Type', label: 'Certificate Type' },
        { id: 'Certificate Number', label: 'Certificate Number' },
        { id: 'Certificate Date', label: 'Certificate Date' },
        { id: 'Certificate Status Group', label: 'Certificate Status Group' },
        { id: 'Certificate Index', label: 'Certificate Index' }
    ];

    // Инициализация – все колонки выбраны
    useEffect(() => {
        setSelectedColumns(allColumns.map(col => col.id));
    }, []);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            const validTypes = [
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'application/vnd.ms-excel'
            ];

            if (!validTypes.includes(file.type) &&
                !file.name.endsWith('.xlsx') &&
                !file.name.endsWith('.xls')) {
                alert('Пожалуйста, выберите файл Excel (.xlsx или .xls)');
                event.target.value = '';
                return;
            }

            setSelectedFile(file);
            setUploadError(null);
        }
    };

    const toggleColumn = (columnId) => {
        setSelectedColumns(prev => {
            if (prev.includes(columnId)) {
                return prev.filter(id => id !== columnId);
            } else {
                return [...prev, columnId];
            }
        });
    };

    const selectAllColumns = () => {
        setSelectedColumns(allColumns.map(col => col.id));
    };

    const deselectAllColumns = () => {
        setSelectedColumns([]);
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            alert('Пожалуйста, выберите файл');
            return;
        }

        if (selectedColumns.length === 0) {
            alert('Пожалуйста, выберите хотя бы одну колонку');
            return;
        }

        setIsUploading(true);
        setIsLoading(true);
        setUploadError(null);
        setTaskId(null);

        try {
            const columnSelection = { selectedColumns };
            // reportType захардкожен в api.js как 'CIS_INFO', поэтому не передаём
            const response = await apiService.uploadFile(selectedFile, columnSelection);

            console.log('Upload response:', response);

            if (response && response.id) {
                setTaskId(response.id);
                const sessionId = response.sessionId;
                if (sessionId) {
                    console.log('📌 SessionId from server:', sessionId);
                    localStorage.setItem('sessionId', sessionId);
                    connect(sessionId);
                    // Запрос прогресса будет отправлен автоматически после подключения
                }
            } else {
                throw new Error('Не удалось получить ID задачи');
            }
        } catch (error) {
            console.error('Upload error:', error);
            setUploadError(error.message);
            setIsLoading(false);
            setIsUploading(false);
        }
    };

    const handleDownload = () => {
        const id = taskId || (result && result.id);
        if (id) {
            // Используем window.location для скачивания (или метод из api)
            window.location.href = `http://localhost:8080/download/${id}`;
        }
    };

    const isComplete = progress &&
        (progress.status === 'SUCCESS' || progress.status === 'COMPLETED');

    const isError = (progress && progress.status === 'ERROR') ||
        error ||
        uploadError;

    // Запрос прогресса при подключении
    useEffect(() => {
        if (connected && taskId) {
            console.log('🔌 WebSocket connected, requesting progress...');
            requestProgress();
            // Повторный запрос через 2 секунды на случай, если первый не дошёл
            const timer = setTimeout(() => {
                if (connected && taskId) {
                    requestProgress();
                }
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [connected, taskId, requestProgress]);

    return (
        <div className="file-upload-container">
            <div className="header">
                <h1 className="title">CIS Info</h1>
                <p className="subtitle">Загрузите файл для получения информации по CIS кодам</p>
            </div>

            <div className="main-card">
                <div className="upload-area" onClick={() => document.getElementById('fileInput').click()}>
                    <input
                        id="fileInput"
                        type="file"
                        className="file-input-hidden"
                        accept=".xlsx,.xls"
                        onChange={handleFileChange}
                        disabled={isLoading || isUploading}
                    />
                    <div className="upload-icon">📄</div>
                    <div className="upload-text">
                        {selectedFile ? (
                            <>
                                <span className="file-name">{selectedFile.name}</span>
                                <span className="file-size">
                                    ({(selectedFile.size / 1024).toFixed(2)} KB)
                                </span>
                            </>
                        ) : (
                            <>
                                <span className="primary-text">Нажмите для выбора файла</span>
                                <span className="secondary-text">или перетащите его сюда</span>
                            </>
                        )}
                    </div>
                </div>

                <button
                    className="btn-upload"
                    onClick={handleUpload}
                    disabled={!selectedFile || isLoading || isUploading}
                >
                    {isUploading || isLoading ? (
                        <>
                            <span className="spinner"></span>
                            Обработка...
                        </>
                    ) : (
                        'Загрузить и обработать'
                    )}
                </button>

                <div className="connection-status">
                    <span className={`status-dot ${connected ? 'connected' : 'disconnected'}`} />
                    <span className="status-text">
                        {connected ? '✅ Подключено к серверу' : '⏳ Ожидание подключения...'}
                    </span>
                    {taskId && (
                        <span className="task-id-badge">
                            ID: {taskId.substring(0, 8)}...
                        </span>
                    )}
                </div>
            </div>

            {/* Выбор колонок */}
            <div className="columns-section">
                <div className="columns-header" onClick={() => setIsColumnSelectionOpen(!isColumnSelectionOpen)}>
                    <div className="columns-header-left">
                        <span className="columns-icon">📋</span>
                        <span className="columns-title">Выбор колонок для отчета</span>
                        <span className="columns-count">
                            Выбрано {selectedColumns.length} из {allColumns.length}
                        </span>
                    </div>
                    <span className={`columns-arrow ${isColumnSelectionOpen ? 'open' : ''}`}>▼</span>
                </div>

                {isColumnSelectionOpen && (
                    <div className="columns-body">
                        <div className="columns-actions">
                            <button className="btn-action" onClick={selectAllColumns}>
                                Выбрать все
                            </button>
                            <button className="btn-action" onClick={deselectAllColumns}>
                                Снять все
                            </button>
                        </div>
                        <div className="columns-grid">
                            {allColumns.map((column) => (
                                <div
                                    key={column.id}
                                    className={`column-chip ${selectedColumns.includes(column.id) ? 'selected' : ''}`}
                                    onClick={() => toggleColumn(column.id)}
                                >
                                    <span className="column-check">
                                        {selectedColumns.includes(column.id) ? '✓' : ''}
                                    </span>
                                    <span className="column-label">{column.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Прогресс */}
            {progress && (
                <div className="progress-section">
                    <ProgressBar progress={progress} />
                </div>
            )}

            {/* Результат */}
            {isComplete && (
                <div className="result-section">
                    <div className="success-message">
                        <span className="success-icon">✅</span>
                        <div className="success-content">
                            <span className="success-title">Обработка завершена успешно!</span>
                            <span className="success-subtitle">
                                Тип отчета: CIS INFO
                            </span>
                        </div>
                        <button
                            className="btn-download"
                            onClick={handleDownload}
                        >
                            📥 Скачать результат
                        </button>
                    </div>
                </div>
            )}

            {/* Ошибка */}
            {isError && !uploadError && (
                <div className="error-section">
                    <div className="error-message">
                        <span className="error-icon">❌</span>
                        <div className="error-content">
                            <span className="error-title">Ошибка</span>
                            <span className="error-text">
                                {progress?.errorDetails || error?.message || 'Неизвестная ошибка'}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {uploadError && (
                <div className="error-section">
                    <div className="error-message">
                        <span className="error-icon">❌</span>
                        <div className="error-content">
                            <span className="error-title">Ошибка загрузки</span>
                            <span className="error-text">{uploadError}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FileUpload; // <-- ВАЖНО: добавлен экспорт