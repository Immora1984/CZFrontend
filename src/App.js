import React, { useState, useEffect, useRef } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import apiService from './services/api';
import ReportSelector from './components/ReportSelector';
import UploadForm from './components/UploadForm';
import './App.css';

function App() {
    const [step, setStep] = useState('select');
    const [selectedReport, setSelectedReport] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedColumns, setSelectedColumns] = useState([]);
    const [taskId, setTaskId] = useState(null);
    const [uploadError, setUploadError] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const hasDownloaded = useRef(false); // флаг для предотвращения повторных скачиваний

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

    useEffect(() => {
        setSelectedColumns(allColumns.map(col => col.id));
    }, []);

    const handleSelectReport = (reportType) => {
        setSelectedReport(reportType);
        setStep('upload');
    };

    const handleUpload = async (file, columns) => {
        if (!file) {
            alert('Пожалуйста, выберите файл');
            return;
        }
        if (columns.length === 0) {
            alert('Пожалуйста, выберите хотя бы одну колонку');
            return;
        }

        setIsUploading(true);
        setIsLoading(true);
        setUploadError(null);
        setTaskId(null);
        hasDownloaded.current = false; // сброс флага для новой задачи

        try {
            const columnSelection = { selectedColumns: columns };
            const response = await apiService.uploadFile(file, columnSelection);
            console.log('Upload response:', response);

            if (response && response.id) {
                setTaskId(response.id);
                const sessionId = response.sessionId;
                if (sessionId) {
                    localStorage.setItem('sessionId', sessionId);
                    connect(sessionId);
                    setTimeout(() => requestProgress(), 500);
                }
                setStep('select');
                setSelectedFile(null);
                setSelectedColumns(allColumns.map(col => col.id));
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

    const handleDownload = async () => {
        const id = taskId || (result && result.id);
        if (id) {
            try {
                await apiService.downloadFile(id);
                console.log('✅ Файл успешно скачан');
            } catch (error) {
                console.error('Ошибка скачивания:', error);
                setUploadError('Не удалось скачать файл: ' + error.message);
            }
        }
    };

    // ✅ Автоматическое скачивание при завершении
    useEffect(() => {
        if (progress && progress.status === 'SUCCESS' && !hasDownloaded.current) {
            const id = taskId || (result && result.id);
            if (id) {
                console.log('⬇️ Автоматическое скачивание файла...');
                hasDownloaded.current = true;
                handleDownload();
                // Также сбрасываем статус isLoading, если он ещё активен
                setIsLoading(false);
                setIsUploading(false);
            }
        }
    }, [progress, taskId, result]);

    // Если ошибка – сбрасываем флаги
    useEffect(() => {
        if (progress && progress.status === 'ERROR') {
            setUploadError(progress.errorDetails || 'Ошибка обработки');
            setIsLoading(false);
            setIsUploading(false);
        }
    }, [progress]);

    useEffect(() => {
        if (connected && taskId) {
            requestProgress();
        }
    }, [connected, taskId, requestProgress]);

    return (
        <div className="app">
            {uploadError && (
                <div className="app-error">
                    ❌ {uploadError}
                    <button onClick={() => setUploadError(null)}>×</button>
                </div>
            )}

            <main className="app-main">
                {step === 'select' && (
                    <ReportSelector
                        onSelect={handleSelectReport}
                        availableReports={['CIS_INFO']}
                        progress={progress}
                        onDownload={handleDownload}
                    />
                )}

                {step === 'upload' && (
                    <UploadForm
                        onUpload={handleUpload}
                        allColumns={allColumns}
                        selectedColumns={selectedColumns}
                        setSelectedColumns={setSelectedColumns}
                        selectedFile={selectedFile}
                        setSelectedFile={setSelectedFile}
                        isUploading={isUploading}
                        onCancel={() => setStep('select')}
                    />
                )}
            </main>
        </div>
    );
}

export default App;